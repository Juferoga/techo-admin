import { AdminApiDouble } from '../../../doubles/admin-api.double';
import { Screen } from '../../../support/screen';

describe('maintenance', () => {
  it('lists requests and filters by status and technician', async () => {
    const screen = await Screen.open('/mantenimiento');
    expect(screen.rows('Solicitudes de mantenimiento')[0]).toEqual(
      expect.arrayContaining(['Fuga en el lavaplatos', 'Plomería', 'Alta', 'Sin asignar', 'Abierta']),
    );

    await screen.choose('Estado', 'Cerrada');
    await screen.choose('Técnico', 'Técnica de Prueba');

    expect(screen.api.last('GET', '/api/maintenance-requests').query).toMatchObject({
      status: 'CLOSED',
      technicianUserId: 'tecnico.demo',
    });
    expect(screen.rows('Solicitudes de mantenimiento')).toHaveLength(1);
  });

  it('assigns a technician and then allows reassigning', async () => {
    const screen = await Screen.open('/mantenimiento/request-open');
    expect(screen.all('.gallery img')).toHaveLength(1);

    await screen.press('Asignar técnico');
    expect(screen.errorOf('Técnico')).toBe('Este campo es obligatorio.');

    await screen.choose('Técnico', 'Técnico Suplente');
    await screen.press('Asignar técnico');

    expect(screen.api.last('POST', '/api/maintenance-requests/request-open/assignment').body).toEqual({
      technicianUserId: 'tecnico.suplente',
    });
    expect(screen.notices()).toBe('Técnico asignado: Técnico Suplente.');
    expect(screen.field<HTMLSelectElement>('Técnico').value).toBe('tecnico.suplente');
    expect(screen.text('.timeline')).toContain('Abierta a Asignada por Admin de Prueba');
    expect(screen.has('Reasignar técnico')).toBe(true);
  });

  it('does not assign closed requests and shows how they ended', async () => {
    const screen = await Screen.open('/mantenimiento/request-closed');

    expect(screen.has('Reasignar técnico')).toBe(false);
    expect(screen.text('main')).toContain('Solo se asigna técnico a solicitudes abiertas o asignadas.');
    expect(screen.text('main')).toContain('Se cambió el interruptor.');
    expect(screen.text('main')).toContain('Esta solicitud no tiene archivos.');
  });

  it('keeps working with user ids when the directory is down', async () => {
    const api = new AdminApiDouble();
    api.fail('GET', '/api/users', 503);
    api.fail('GET', '/api/users', 503, { detail: 'El directorio no responde.' });

    const screen = await Screen.open('/mantenimiento/request-closed', api);

    expect(screen.text('.summary')).toContain('inquilino.demo');
  });
});
