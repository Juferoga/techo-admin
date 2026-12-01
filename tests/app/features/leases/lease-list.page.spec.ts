import { Screen } from '../../../support/screen';

describe('lease list', () => {
  it('filters by unit from the address and by status and tenant on screen', async () => {
    const screen = await Screen.open('/contratos?unidad=unit-102');
    expect(screen.rows('Contratos de arriendo')).toHaveLength(1);

    await screen.choose('Estado', 'Activo');
    await screen.choose('Inquilino', 'Inquilino de Prueba');

    expect(screen.api.last('GET', '/api/leases').query).toEqual({
      unitId: 'unit-102',
      status: 'ACTIVE',
      tenantUserId: 'inquilino.demo',
      page: '0',
      size: '20',
    });
    expect(screen.rows('Contratos de arriendo')[0]).toEqual(
      expect.arrayContaining(['Edificio Demo Norte, 102', 'Inquilino de Prueba', 'Activo']),
    );
  });
});
