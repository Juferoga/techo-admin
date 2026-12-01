export type FieldType = 'string' | 'integer' | 'number' | 'array' | 'file-name';

export type Shape = Record<string, FieldType | `${FieldType}?`>;

export function shapeViolations(body: unknown, shape: Shape): string[] {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return ['body'];
  }
  const record = body as Record<string, unknown>;
  const unknown = Object.keys(record).filter((key) => !(key in shape));
  const invalid = Object.entries(shape)
    .filter(([key, declared]) => {
      const optional = declared.endsWith('?');
      if (!(key in record)) {
        return !optional;
      }
      return !matches(record[key], declared.replace('?', '') as FieldType);
    })
    .map(([key]) => key);
  return [...unknown, ...invalid];
}

function matches(value: unknown, type: FieldType): boolean {
  switch (type) {
    case 'string':
      return typeof value === 'string' && value !== '';
    case 'file-name':
      return typeof value === 'string' && value.includes('.');
    case 'integer':
      return Number.isInteger(value);
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'array':
      return Array.isArray(value);
  }
}
