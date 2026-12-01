import { AdminApiDouble, STORAGE_ORIGIN } from '../../../doubles/admin-api.double';
import { Screen } from '../../../support/screen';

const ACTIVE = '/api/leases/lease-active';
const pdf = (type = 'application/pdf') => new File(['%PDF'], 'cedula.pdf', { type });

describe('lease detail', () => {
  it('activates a draft only after confirming', async () => {
    const screen = await Screen.open('/contratos/lease-draft');
    expect(screen.has('Terminar contrato')).toBe(false);

    await screen.press('Activar contrato');
    expect(screen.api.sent('POST', '/api/leases/lease-draft/activation')).toHaveLength(0);

    await screen.press('Sí, confirmar');

    expect(screen.notices()).toBe('Contrato activado. La unidad quedó arrendada.');
    expect(screen.has('Terminar contrato')).toBe(true);
  });

  it('shows why an activation was refused', async () => {
    const api = new AdminApiDouble();
    api.fail('POST', '/api/leases/lease-draft/activation', 422, { detail: 'La unidad ya tiene un contrato activo.' });
    const screen = await Screen.open('/contratos/lease-draft', api);

    await screen.confirm('Activar contrato');

    expect(screen.alerts()).toContain('La unidad ya tiene un contrato activo.');
    expect(screen.has('Activar contrato')).toBe(true);
  });

  it('terminates an active lease with a reason', async () => {
    const screen = await Screen.open('/contratos/lease-active');

    await screen.press('Terminar contrato');
    expect(screen.errorOf('Motivo de la terminación')).toBe('Este campo es obligatorio.');
    expect(document.activeElement?.id).toBe('termination-reason');
    expect(screen.has('Sí, confirmar')).toBe(false);

    await screen.fill('Motivo de la terminación', '  Entrega anticipada  ');
    await screen.confirm('Terminar contrato');

    expect(screen.api.last('POST', `${ACTIVE}/termination`).body).toEqual({ reason: 'Entrega anticipada' });
    expect(screen.text('.summary')).toContain('Terminado');
    expect(screen.has('Terminar contrato')).toBe(false);
  });

  it('applies an IPC increase and shows the new rent in the history', async () => {
    const screen = await Screen.open('/contratos/lease-active');
    expect(screen.text('main')).toContain('El canon no ha cambiado.');

    await screen.choose('Año del IPC', '2025');
    await screen.fill('Fecha de aplicación', '2027-01-01');
    await screen.press('Aplicar incremento');

    expect(screen.api.last('POST', `${ACTIVE}/rent-increases`).body).toEqual({
      ipcYear: 2025,
      effectiveDate: '2027-01-01',
    });
    expect(screen.notices().replace(/\s/g, ' ')).toBe(
      'Incremento aplicado: el canon pasa de $ 1.000.000 a $ 1.052.000.',
    );
    expect(screen.rows('Incrementos aplicados')[0][1]).toBe('2025');
    expect(screen.errorOf('Fecha de aplicación')).toBe('');
  });

  it('asks for an IPC rate before allowing increases', async () => {
    const api = new AdminApiDouble();
    api.state.ipcRates = [];

    const screen = await Screen.open('/contratos/lease-active', api);

    expect(screen.text('main')).toContain('Primero registra una tasa de IPC.');
  });

  it('uploads a PDF document with its kind', async () => {
    const screen = await Screen.open('/contratos/lease-active');

    await screen.choose('Tipo de documento', 'Identificación');
    await screen.attach('Agregar documento PDF', pdf());

    expect(screen.api.last('POST', `${ACTIVE}/documents/upload-url`).body).toEqual({
      fileName: 'cedula.pdf',
      contentType: 'application/pdf',
    });
    expect(screen.api.requests.some((request) => request.path.startsWith(STORAGE_ORIGIN))).toBe(true);
    expect(screen.api.last('POST', `${ACTIVE}/documents`).body).toMatchObject({
      kind: 'IDENTIFICATION',
      fileName: 'cedula.pdf',
    });
    expect(screen.rows('Documentos del contrato')).toHaveLength(2);
  });

  it('only accepts PDF documents', async () => {
    const screen = await Screen.open('/contratos/lease-active');

    await screen.attach('Agregar documento PDF', pdf('image/png'));

    expect(screen.alerts()).toContain('Elige un documento PDF.');
    expect(screen.api.sent('POST', `${ACTIVE}/documents/upload-url`)).toHaveLength(0);
  });

  it('downloads through a new tab that cannot reach the console', async () => {
    const screen = await Screen.open('/contratos/lease-active');

    await screen.press('Descargar contrato.pdf');

    expect(screen.browser.tab.opener).toBeNull();
    expect(screen.browser.tab.location.replace).toHaveBeenCalledWith(`${STORAGE_ORIGIN}/download/document-1`);
  });

  it('falls back to the same tab when popups are blocked', async () => {
    const screen = await Screen.open('/contratos/lease-active');
    screen.browser.popupsBlocked = true;

    await screen.press('Descargar contrato.pdf');

    expect(screen.browser.location.assign).toHaveBeenCalledWith(`${STORAGE_ORIGIN}/download/document-1`);
  });

  it('closes the empty tab when the link cannot be issued', async () => {
    const api = new AdminApiDouble();
    api.fail('GET', `${ACTIVE}/documents/document-1/download-url`, 503, { detail: 'No hay almacenamiento.' });
    const screen = await Screen.open('/contratos/lease-active', api);

    await screen.press('Descargar contrato.pdf');

    expect(screen.browser.tab.close).toHaveBeenCalled();
    expect(screen.alerts()).toContain('No hay almacenamiento.');
  });
});
