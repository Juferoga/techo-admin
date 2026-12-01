import { AdminApiDouble, STORAGE_ORIGIN } from '../../../doubles/admin-api.double';
import { Screen } from '../../../support/screen';

const photo = (type: string) => new File(['contenido'], 'fachada.png', { type });
const UNIT = '/api/units/unit-101';

describe('unit detail', () => {
  it('moves a free unit to repair and back, carrying the current version', async () => {
    const screen = await Screen.open('/unidades/unit-101');

    await screen.press('Marcar en arreglo');
    expect(screen.api.last('PUT', `${UNIT}/status`).body).toEqual({ status: 'UNDER_REPAIR', version: 3 });
    expect(screen.has('Crear contrato')).toBe(false);

    await screen.press('Marcar como libre');

    expect(screen.api.last('PUT', `${UNIT}/status`).body).toEqual({ status: 'AVAILABLE', version: 4 });
    expect(screen.notices()).toBe('Estado actualizado.');
  });

  it('does not offer manual status changes on a leased unit', async () => {
    const screen = await Screen.open('/unidades/unit-102');

    expect(screen.has('Marcar en arreglo')).toBe(false);
    expect(screen.has('Marcar como libre')).toBe(false);
    expect(screen.has('Ver contratos de la unidad')).toBe(true);
  });

  it('offers to reload after a version conflict', async () => {
    const api = new AdminApiDouble();
    const screen = await Screen.open('/unidades/unit-101', api);
    api.state.units[0].version = 9;
    api.state.units[0].baseRent = 950000;

    await screen.press('Guardar cambios');
    expect(screen.alerts()).toContain('La versión no coincide.');

    await screen.press('Recargar datos');
    expect(screen.field('Canon base en pesos').value).toBe('950000');

    await screen.press('Guardar cambios');
    expect(api.last('PUT', UNIT).body).toEqual({
      code: '101',
      type: 'STUDIO',
      areaM2: 28.5,
      bedrooms: 1,
      baseRent: 950000,
      version: 9,
    });
    expect(screen.notices()).toBe('Cambios guardados.');
  });

  it('uploads a photo to storage and then registers it', async () => {
    const screen = await Screen.open('/unidades/unit-101');

    await screen.attach('Agregar foto (JPEG, PNG o WebP)', photo('image/png'));

    expect(screen.api.last('POST', `${UNIT}/photos/upload-url`).body).toEqual({
      fileName: 'fachada.png',
      contentType: 'image/png',
    });
    const stored = screen.api.requests.find((request) => request.method === 'PUT' && request.path.startsWith(STORAGE_ORIGIN))!;
    expect(stored.headers).toEqual({ 'content-type': 'image/png' });
    expect(screen.api.last('POST', `${UNIT}/photos`).body).toMatchObject({ contentType: 'image/png' });
    expect(screen.all('.gallery img')).toHaveLength(2);
    expect(screen.notices()).toBe('Foto agregada.');
  });

  it('rejects other formats without calling the API', async () => {
    const screen = await Screen.open('/unidades/unit-101');

    await screen.attach('Agregar foto (JPEG, PNG o WebP)', photo('image/gif'));

    expect(screen.alerts()).toContain('Elige una foto JPEG, PNG o WebP.');
    expect(screen.api.sent('POST', `${UNIT}/photos/upload-url`)).toHaveLength(0);
  });

  it('does not register a photo that storage rejected', async () => {
    const api = new AdminApiDouble();
    api.breakStorage();
    const screen = await Screen.open('/unidades/unit-101', api);

    await screen.attach('Agregar foto (JPEG, PNG o WebP)', photo('image/webp'));

    expect(screen.alerts()).toContain('No pudimos subir el archivo');
    expect(api.sent('POST', `${UNIT}/photos`)).toHaveLength(0);
  });

  it('deletes a photo only after confirming', async () => {
    const screen = await Screen.open('/unidades/unit-101');

    await screen.press('Eliminar la foto 1');
    await screen.press('Cancelar');
    expect(screen.api.sent('DELETE', `${UNIT}/photos/photo-1`)).toHaveLength(0);

    await screen.confirm('Eliminar la foto 1');

    expect(screen.api.sent('DELETE', `${UNIT}/photos/photo-1`)).toHaveLength(1);
    expect(screen.text('main')).toContain('Esta unidad aún no tiene fotos.');
  });

  it('explains a missing unit', async () => {
    const screen = await Screen.open('/unidades/desconocida');

    expect(screen.alerts()).toContain('No existe el recurso.');
  });
});
