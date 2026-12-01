import { AdminApiDouble } from '../../../doubles/admin-api.double';
import { Screen } from '../../../support/screen';

async function fillTerms(screen: Screen): Promise<void> {
  await screen.choose('Inquilino', 'Inquilino de Prueba');
  await screen.fill('Fecha inicial', '2027-01-01');
  await screen.fill('Fecha final', '2027-12-31');
}

async function fillGuarantor(screen: Screen, position: number, name: string): Promise<void> {
  const scope = `fieldset:nth-of-type(${position})`;
  await screen.fill('Nombre completo', name, scope);
  await screen.fill('Documento', `000000000${position}`, scope);
  await screen.fill('Teléfono', '0000000000', scope);
  await screen.fill('Correo', `fiador${position}@techo.test`, scope);
}

describe('lease creation', () => {
  it('offers only free units and suggests their base rent', async () => {
    const screen = await Screen.open('/contratos/nuevo?unidad=unit-101');

    expect(screen.api.last('GET', '/api/units').query['status']).toBe('AVAILABLE');
    expect(screen.options('Unidad libre')).toHaveLength(2);
    expect(screen.field<HTMLSelectElement>('Unidad libre').value).toBe('unit-101');
    expect(screen.field('Canon en pesos').value).toBe('900000');
  });

  it('requires a complete guarantor, a valid payment day and ordered dates', async () => {
    const screen = await Screen.open('/contratos/nuevo');
    await screen.fill('Día de pago (1 a 28)', '31');
    await screen.fill('Fecha inicial', '2027-06-01');
    await screen.fill('Fecha final', '2027-05-01');
    await screen.fill('Correo', 'sin-arroba');

    await screen.press('Crear contrato');

    expect(screen.api.sent('POST', '/api/leases')).toHaveLength(0);
    expect(screen.errorOf('Día de pago (1 a 28)')).toBe('El valor máximo es 28.');
    expect(screen.errorOf('Fecha final')).toBe('La fecha final debe ser posterior a la inicial.');
    expect(screen.errorOf('Nombre completo')).toBe('Este campo es obligatorio.');
    expect(screen.errorOf('Correo')).toBe('Escribe un correo válido.');
    expect(screen.has('Quitar fiador 1')).toBe(false);

    await screen.fill('Fecha inicial', '2027-04-01');

    expect(screen.errorOf('Fecha final')).toBe('');
  });

  it('creates a draft with its guarantors and opens it', async () => {
    const screen = await Screen.open('/contratos/nuevo');
    await screen.choose('Unidad libre', 'Edificio Demo Norte, 101');
    await fillTerms(screen);
    await fillGuarantor(screen, 1, 'Primera Fiadora');
    await screen.press('Agregar otro fiador');
    await screen.press('Agregar otro fiador');
    await screen.press('Quitar fiador 3');
    await fillGuarantor(screen, 2, 'Segundo Fiador');

    await screen.press('Crear contrato');

    expect(screen.api.last('POST', '/api/leases').body).toEqual({
      unitId: 'unit-101',
      tenantUserId: 'inquilino.demo',
      rentAmount: 900000,
      paymentDay: 5,
      startDate: '2027-01-01',
      endDate: '2027-12-31',
      guarantors: [
        { fullName: 'Primera Fiadora', documentNumber: '0000000001', phone: '0000000000', email: 'fiador1@techo.test' },
        { fullName: 'Segundo Fiador', documentNumber: '0000000002', phone: '0000000000', email: 'fiador2@techo.test' },
      ],
    });
    expect(screen.heading()).toBe('Contrato de Edificio Demo Norte, 101');
    expect(screen.has('Activar contrato')).toBe(true);
  });

  it('shows which guarantor the server rejected', async () => {
    const api = new AdminApiDouble();
    api.fail('POST', '/api/leases', 400, {
      errors: [{ field: 'guarantors[0].email', message: 'Ese correo no se admite.' }],
    });
    const screen = await Screen.open('/contratos/nuevo?unidad=unit-101', api);
    await fillTerms(screen);
    await fillGuarantor(screen, 1, 'Primera Fiadora');

    await screen.press('Crear contrato');

    expect(screen.errorOf('Correo')).toBe('Ese correo no se admite.');
    expect(screen.alerts()).toContain('Correo (fiador 1): Ese correo no se admite.');
  });

  it('explains when there is nothing to lease', async () => {
    const api = new AdminApiDouble();
    api.state.units = [];

    const screen = await Screen.open('/contratos/nuevo', api);

    expect(screen.text('main')).toContain('No hay unidades libres.');
  });
});
