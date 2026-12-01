import { AdminApiDouble } from '../../../doubles/admin-api.double';
import { Screen } from '../../../support/screen';

describe('rates', () => {
  it('saves an IPC rate under its year', async () => {
    const screen = await Screen.open('/tasas');

    await screen.fill('Año', '2026');
    await screen.fill('Porcentaje de IPC', '4.85');
    await screen.press('Guardar IPC');

    expect(screen.api.last('PUT', '/api/ipc-rates/2026').body).toEqual({ percentage: 4.85 });
    expect(screen.rows('Tasas de IPC registradas')).toHaveLength(2);
    expect(screen.field('Año').value).toBe('');
    expect(screen.errorOf('Año')).toBe('');
  });

  it('shows the late fee as a percentage and stores it as a fraction', async () => {
    const screen = await Screen.open('/tasas');
    expect(screen.rows('Tasas de mora registradas')[0][1]).toBe('2 %');

    await screen.fill('Vigente desde', '2027-01-01');
    await screen.fill('Tasa mensual en porcentaje', '2.15');
    await screen.press('Guardar tasa de mora');

    expect(screen.api.last('PUT', '/api/late-fee-rates/2027-01-01').body).toEqual({ monthlyRate: 0.0215 });
    expect(screen.notices()).toBe('Tasa de mora guardada.');
  });

  it('refuses values outside the allowed range', async () => {
    const screen = await Screen.open('/tasas');
    await screen.fill('Vigente desde', '2027-01-01');
    await screen.fill('Tasa mensual en porcentaje', '-1');

    await screen.press('Guardar tasa de mora');

    expect(screen.errorOf('Tasa mensual en porcentaje')).toBe('El valor mínimo es 0.');
    expect(screen.api.sent('PUT', '/api/late-fee-rates/2027-01-01')).toHaveLength(0);
  });

  it('keeps one section usable when the other fails', async () => {
    const api = new AdminApiDouble();
    api.fail('GET', '/api/late-fee-rates', 503, { detail: 'payments no responde.' });
    api.state.ipcRates = [];

    const screen = await Screen.open('/tasas', api);

    expect(screen.alerts()).toContain('payments no responde.');
    expect(screen.text('main')).toContain('Aún no hay tasas de IPC.');
  });
});
