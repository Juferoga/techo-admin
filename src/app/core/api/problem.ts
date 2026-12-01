import { HttpErrorResponse } from '@angular/common/http';

export interface FieldProblem {
  field: string;
  message: string;
}

export interface Problem {
  status: number;
  title: string;
  detail: string;
  code?: string;
  requestId?: string;
  errors: FieldProblem[];
}

export class ProblemError extends Error {
  constructor(readonly problem: Problem) {
    super(problem.detail);
  }
}

const FALLBACKS: Record<number, [string, string]> = {
  0: ['Sin conexión', 'No pudimos conectar con el servidor. Revisa tu red e inténtalo de nuevo.'],
  401: ['Tu sesión venció', 'Inicia sesión de nuevo para continuar.'],
  403: ['Acceso denegado', 'Solo el grupo admins puede usar la consola.'],
  404: ['No encontrado', 'No encontramos lo que buscas.'],
  409: ['Conflicto', 'La información cambió. Recarga los datos e inténtalo de nuevo.'],
  502: ['Servicio no disponible', 'Un servicio no respondió. Inténtalo de nuevo en un momento.'],
  503: ['Servicio no disponible', 'Un servicio no respondió. Inténtalo de nuevo en un momento.'],
  504: ['Servicio no disponible', 'Un servicio tardó demasiado. Inténtalo de nuevo en un momento.'],
};

const UNEXPECTED: [string, string] = [
  'Error inesperado',
  'Algo salió mal. Inténtalo de nuevo.',
];

export function toProblem(error: unknown): Problem {
  if (error instanceof ProblemError) {
    return error.problem;
  }
  const status = error instanceof HttpErrorResponse ? error.status : -1;
  const body = asRecord(error instanceof HttpErrorResponse ? error.error : undefined);
  const [title, detail] = FALLBACKS[status] ?? UNEXPECTED;
  return {
    status,
    title: text(body['title']) ?? title,
    detail: text(body['detail']) ?? detail,
    code: text(body['code']),
    requestId: text(body['requestId']),
    errors: fieldProblems(body['errors']),
  };
}

export function normalizeFieldPath(field: string): string {
  return field.replace(/\[(\d+)\]/g, '.$1');
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

function fieldProblems(value: unknown): FieldProblem[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.flatMap((entry) => {
    const record = asRecord(entry);
    const field = text(record['field']);
    const message = text(record['message']);
    return field && message ? [{ field: normalizeFieldPath(field), message }] : [];
  });
}
