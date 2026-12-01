import { AdminApiDouble } from '../../../doubles/admin-api.double';
import { Screen } from '../../../support/screen';

describe('buildings', () => {
  it('lists buildings with the owner name and filters by campus', async () => {
    const screen = await Screen.open('/edificios');
    expect(screen.rows('Edificios registrados')[0]).toEqual(
      expect.arrayContaining(['Edificio Demo Norte', 'Ingeniería', 'Propietaria de Prueba']),
    );

    await screen.choose('Sede cercana', 'Bosa');

    expect(screen.api.last('GET', '/api/buildings').query['campus']).toBe('BOSA');
    expect(screen.text('main')).toContain('No hay edificios con este filtro.');
  });

  it('validates before sending and focuses the first invalid field', async () => {
    const screen = await Screen.open('/edificios/nuevo');

    await screen.press('Crear edificio');

    expect(screen.api.sent('POST', '/api/buildings')).toHaveLength(0);
    expect(screen.errorOf('Nombre')).toBe('Este campo es obligatorio.');
    expect(screen.field('Nombre').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement?.id).toBe('building-owner');
  });

  it('creates a building owned by a landlord and opens it', async () => {
    const screen = await Screen.open('/edificios/nuevo');
    expect(screen.options('Propietario')).toEqual(['Elige un propietario', 'Propietaria de Prueba (propietario.demo)']);

    await screen.choose('Propietario', 'Propietaria de Prueba');
    await screen.fill('Nombre', 'Edificio Demo Sur');
    await screen.fill('Dirección', 'Carrera Ficticia 4 # 5-6');
    await screen.choose('Sede cercana', 'Macarena');
    await screen.press('Crear edificio');

    expect(screen.api.last('POST', '/api/buildings').body).toEqual({
      ownerUserId: 'propietario.demo',
      name: 'Edificio Demo Sur',
      address: 'Carrera Ficticia 4 # 5-6',
      city: 'Bogotá',
      campus: 'MACARENA',
    });
    expect(screen.heading()).toBe('Edificio Demo Sur');
    expect(screen.text('main')).toContain('Este edificio aún no tiene unidades.');
  });

  it('edits a building and places server field errors next to their inputs', async () => {
    const api = new AdminApiDouble();
    api.fail('PUT', '/api/buildings/building-1', 400, {
      detail: 'Revisa los datos.',
      errors: [{ field: 'address', message: 'La dirección es muy larga.' }],
    });
    const screen = await Screen.open('/edificios/building-1', api);
    expect(screen.field('Nombre').value).toBe('Edificio Demo Norte');
    expect(screen.field<HTMLSelectElement>('Propietario').value).toBe('propietario.demo');
    expect(screen.rows('Unidades del edificio')).toHaveLength(3);

    await screen.press('Guardar cambios');

    expect(screen.errorOf('Dirección')).toBe('La dirección es muy larga.');
    expect(screen.alerts()).toContain('Dirección: La dirección es muy larga.');

    await screen.press('Guardar cambios');

    expect(screen.notices()).toBe('Cambios guardados.');
    expect(screen.errorOf('Dirección')).toBe('');
  });
});
