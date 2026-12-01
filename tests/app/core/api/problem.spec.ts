import { HttpErrorResponse } from '@angular/common/http';
import { ProblemError, toProblem } from '../../../../src/app/core/api/problem';

describe('toProblem', () => {
  it('keeps the RFC 9457 members and maps field paths', () => {
    const problem = toProblem(
      new HttpErrorResponse({
        status: 400,
        error: {
          type: 'about:blank',
          title: 'Solicitud no válida',
          status: 400,
          detail: 'Revisa los datos.',
          code: 'VALIDATION_ERROR',
          requestId: 'abc-123',
          errors: [{ field: 'guarantors[1].email', message: 'No es un correo.' }, { field: 'x' }],
        },
      }),
    );

    expect(problem).toEqual({
      status: 400,
      title: 'Solicitud no válida',
      detail: 'Revisa los datos.',
      code: 'VALIDATION_ERROR',
      requestId: 'abc-123',
      errors: [{ field: 'guarantors.1.email', message: 'No es un correo.' }],
    });
  });

  it.each([
    [0, 'Sin conexión'],
    [401, 'Tu sesión venció'],
    [503, 'Servicio no disponible'],
    [500, 'Error inesperado'],
  ])('explains a %i answer that is not a problem document', (status, title) => {
    const problem = toProblem(new HttpErrorResponse({ status, error: 'texto plano' }));

    expect(problem).toMatchObject({ status, title, errors: [] });
  });

  it('respects problems raised by the application and hides unknown failures', () => {
    const raised = { status: 0, title: 'Propio', detail: 'Detalle', errors: [] };

    expect(toProblem(new ProblemError(raised))).toBe(raised);
    expect(toProblem(new Error('secreto interno')).detail).not.toContain('secreto');
  });
});
