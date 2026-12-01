import { AdminApiDouble } from '../../../doubles/admin-api.double';
import { Screen } from '../../../support/screen';

describe('dashboard', () => {
  it('goes from loading to the figures, each linking to its filtered list', async () => {
    const api = new AdminApiDouble();
    const release = api.hold('GET', '/api/dashboard');
    const screen = await Screen.open('/tablero', api);
    expect(screen.text('main')).toContain('Cargando el tablero');

    release();
    await screen.settle();

    const stats = screen.all('.stats li').map((item) => item.textContent!.replace(/\s+/g, ' ').trim());
    expect(stats).toEqual(expect.arrayContaining(['12 Total', '5 Libres', '2 Cuentas en mora', '1 En curso']));
    expect(stats.join(' ').replace(/\s/g, ' ')).toContain('$ 1.850.000 Saldo en mora');

    await screen.press('5 Libres');

    expect(api.last('GET', '/api/units').query).toMatchObject({ status: 'AVAILABLE', page: '0' });
    expect(screen.field<HTMLSelectElement>('Estado').value).toBe('AVAILABLE');
  });

  it('guides a first use without units', async () => {
    const api = new AdminApiDouble();
    api.state.dashboard.units = { total: 0, available: 0, leased: 0, underRepair: 0 };

    const screen = await Screen.open('/tablero', api);

    expect(screen.text('main')).toContain('Aún no hay unidades');
  });

  it('shows the problem and recovers on retry', async () => {
    const api = new AdminApiDouble();
    api.fail('GET', '/api/dashboard', 502, { title: 'Mala puerta de enlace', detail: 'payments no respondió.' });
    const screen = await Screen.open('/tablero', api);
    expect(screen.alerts()).toContain('payments no respondió.');

    await screen.press('Reintentar');

    expect(screen.text('main')).toContain('Cartera en mora');
    expect(screen.alerts()).toBe('');
  });
});
