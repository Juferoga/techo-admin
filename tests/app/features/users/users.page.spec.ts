import { AdminApiDouble } from '../../../doubles/admin-api.double';
import { Screen } from '../../../support/screen';

describe('users', () => {
  it('lists the directory and filters it by group', async () => {
    const screen = await Screen.open('/usuarios');
    expect(screen.rows('Usuarios del directorio')).toHaveLength(5);

    await screen.choose('Grupo', 'Técnicos');

    expect(screen.api.last('GET', '/api/users').query).toEqual({ group: 'tecnicos', page: '0', size: '20' });
    expect(screen.rows('Usuarios del directorio').map((row) => row[0])).toEqual(['tecnico.demo', 'tecnico.suplente']);
  });

  it('pages through long lists starting at page zero', async () => {
    const api = new AdminApiDouble();
    api.state.users = Array.from({ length: 23 }, (_, index) => ({
      userId: `usuario.${index}`,
      name: `Persona ${index}`,
      email: `usuario.${index}@techo.test`,
      groups: ['inquilinos'],
    }));
    const screen = await Screen.open('/usuarios', api);
    expect(screen.text('.pager p')).toBe('Página 1 de 2. Resultados: 23');

    await screen.press('Siguiente');

    expect(api.last('GET', '/api/users').query['page']).toBe('1');
    expect(screen.rows('Usuarios del directorio')).toHaveLength(3);
    expect(screen.control('Siguiente').hasAttribute('disabled')).toBe(true);
  });

  it('says when a group is empty', async () => {
    const api = new AdminApiDouble();
    api.state.users = [];

    const screen = await Screen.open('/usuarios', api);

    expect(screen.text('main')).toContain('No hay usuarios en este grupo.');
  });
});
