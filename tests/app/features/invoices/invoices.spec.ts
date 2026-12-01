import { AdminApiDouble } from '../../../doubles/admin-api.double';
import { currentPeriod } from '../../../../src/app/shared/format';
import { Screen } from '../../../support/screen';

describe('invoices', () => {
  it('filters by status and period, ignoring a half written period', async () => {
    const screen = await Screen.open('/cuentas?estado=OVERDUE&contrato=lease-active');
    expect(screen.rows('Cuentas de cobro')).toHaveLength(1);

    await screen.fill('Periodo', '2026-11');
    expect(screen.api.last('GET', '/api/invoices').query).toEqual({
      status: 'OVERDUE',
      leaseId: 'lease-active',
      period: '2026-11',
      page: '0',
      size: '20',
    });

    await screen.fill('Periodo', '2026-1');
    expect(screen.api.last('GET', '/api/invoices').query['period']).toBeUndefined();
  });

  it('generates the invoices of a period and reports what it did', async () => {
    const screen = await Screen.open('/cuentas');
    expect(screen.field('Periodo (AAAA-MM)').value).toBe(currentPeriod());

    await screen.fill('Periodo (AAAA-MM)', '2027-02');
    await screen.press('Generar cuentas');

    expect(screen.api.last('POST', '/api/invoices/generation').body).toEqual({ period: '2027-02' });
    expect(screen.notices()).toBe('Periodo 2027-02: cuentas creadas 4, omitidas 1.');
    expect(screen.api.sent('GET', '/api/invoices')).toHaveLength(2);
  });

  it('evaluates late payments with or without a cut-off date', async () => {
    const screen = await Screen.open('/cuentas');

    await screen.press('Evaluar mora');
    expect(screen.api.last('POST', '/api/invoices/overdue-evaluation').body).toEqual({});

    await screen.fill('Fecha de corte (opcional)', '2026-11-30');
    await screen.press('Evaluar mora');

    expect(screen.api.last('POST', '/api/invoices/overdue-evaluation').body).toEqual({ asOf: '2026-11-30' });
    expect(screen.notices()).toBe('Cuentas evaluadas: 7. En mora: 2.');
  });

  it('does not send the same action twice while it is running', async () => {
    const api = new AdminApiDouble();
    const release = api.hold('POST', '/api/invoices/generation');
    const screen = await Screen.open('/cuentas', api);

    await screen.press('Generar cuentas');
    expect(screen.control('Generar cuentas').hasAttribute('disabled')).toBe(true);
    screen.all<HTMLFormElement>('form')[0].dispatchEvent(new Event('submit'));
    await screen.settle();
    release();
    await screen.settle();

    expect(api.sent('POST', '/api/invoices/generation')).toHaveLength(1);
  });

  it('shows the concepts and payments of an invoice', async () => {
    const screen = await Screen.open('/cuentas/invoice-1');

    expect(screen.rows('Conceptos de la cuenta').map((row) => row[0])).toEqual(['Canon', 'Interés de mora']);
    expect(screen.rows('Pagos registrados')[0]).toEqual(
      expect.arrayContaining(['Transferencia simulada', 'Sin referencia']),
    );
    expect(screen.text('.summary').replace(/\s/g, ' ')).toContain('$ 620.000');
  });
});
