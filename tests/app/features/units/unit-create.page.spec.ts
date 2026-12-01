import { Screen } from '../../../support/screen';

describe('unit creation', () => {
  it('creates a unit inside its building with numeric values', async () => {
    const screen = await Screen.open('/edificios/building-1/unidades/nueva');

    await screen.fill('Código', '201');
    await screen.choose('Tipo', 'Apartamento');
    await screen.fill('Área en metros cuadrados', '45.255');
    await screen.fill('Alcobas', '2');
    await screen.fill('Canon base en pesos', '1300000');
    await screen.press('Crear unidad');
    expect(screen.errorOf('Área en metros cuadrados')).toBe('Usa máximo dos decimales.');

    await screen.fill('Área en metros cuadrados', '45.25');
    await screen.press('Crear unidad');

    expect(screen.api.last('POST', '/api/units').body).toEqual({
      buildingId: 'building-1',
      code: '201',
      type: 'APARTMENT',
      areaM2: 45.25,
      bedrooms: 2,
      baseRent: 1300000,
    });
    expect(screen.heading()).toBe('Unidad 201');
  });
});
