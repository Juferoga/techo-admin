import { Screen } from '../../../support/screen';

describe('unit list', () => {
  it('combines the filters and drops the query filter when the menu is used again', async () => {
    const screen = await Screen.open('/unidades?estado=LEASED');
    expect(screen.rows('Unidades registradas').map((row) => row[0])).toEqual(['102']);

    await screen.choose('Tipo', 'Apartaestudio');
    expect(screen.api.last('GET', '/api/units').query).toEqual({
      status: 'LEASED',
      type: 'STUDIO',
      page: '0',
      size: '20',
    });

    await screen.press('Unidades');

    expect(screen.api.last('GET', '/api/units').query['status']).toBeUndefined();
    expect(screen.rows('Unidades registradas')).toHaveLength(3);
  });
});
