import { AdminApiDouble } from '../doubles/admin-api.double';
import { Screen } from '../support/screen';

const NOTICE = 'Proyecto académico, no es un canal oficial de la Universidad Distrital';

describe('shell', () => {
  it('shows the university mark within its rules, the product name, the user and the notice', async () => {
    const screen = await Screen.open('/tablero');

    const mark = screen.element.querySelector<HTMLImageElement>('.brand-mark')!;
    expect(mark.getAttribute('src')).toBe('/brand/udistrital-color.svg');
    expect(mark.alt).toBe('U. Distrital');
    expect(Number(mark.getAttribute('width'))).toBeGreaterThanOrEqual(120);
    expect(screen.text('.product-name')).toBe('Techo administración');
    expect(screen.text('.signed-in')).toBe('Sesión de Admin de Prueba');
    expect(screen.text('footer')).toBe(NOTICE);
    expect(document.title).toBe('Tablero | Techo administración');
  });

  it('identifies itself to the API on every call', async () => {
    const screen = await Screen.open('/tablero');

    expect(screen.api.requests.length).toBeGreaterThan(1);
    for (const request of screen.api.requests) {
      expect(request.headers).toMatchObject({ 'x-client': 'admin', 'x-requested-with': 'XMLHttpRequest' });
    }
  });

  it('holds the pages back while the session is being checked', async () => {
    const api = new AdminApiDouble();
    const release = api.hold('GET', '/api/session');
    const screen = await Screen.open('/tablero', api);

    expect(screen.text('main')).toContain('Comprobando tu sesión');
    expect(screen.text('footer')).toBe(NOTICE);
    expect(api.sent('GET', '/api/dashboard')).toHaveLength(0);

    release();
    await screen.settle();

    expect(screen.heading()).toBe('Tablero');
  });

  it('blocks people outside the admins group', async () => {
    const api = new AdminApiDouble();
    api.fail('GET', '/api/session', 403, { title: 'Prohibido', detail: 'Necesitas el grupo admins.' });
    const screen = await Screen.open('/usuarios', api);

    expect(screen.alerts()).toContain('Necesitas el grupo admins.');
    expect(screen.element.querySelector('nav')).toBeNull();
    expect(screen.text('footer')).toBe(NOTICE);
    expect(api.sent('GET', '/api/users')).toHaveLength(0);
  });

  it('offers to sign in again when the session expired', async () => {
    const api = new AdminApiDouble();
    api.fail('GET', '/api/session', 401);
    const screen = await Screen.open('/tablero', api);

    await screen.press('Iniciar sesión de nuevo');

    expect(screen.browser.location.reload).toHaveBeenCalled();
  });

  it('retries a failed session check', async () => {
    const api = new AdminApiDouble();
    api.fail('GET', '/api/session', 503, { detail: 'El directorio no responde.' });
    const screen = await Screen.open('/tablero', api);
    expect(screen.alerts()).toContain('Referencia para soporte: request-id-de-prueba');

    await screen.press('Reintentar');

    expect(screen.heading()).toBe('Tablero');
  });

  it('keeps the notice on unknown addresses', async () => {
    const screen = await Screen.open('/no-existe');

    expect(screen.heading()).toBe('Página no encontrada');
    expect(screen.text('footer')).toBe(NOTICE);
  });

  it('toggles the menu on small screens and moves focus to the new page', async () => {
    const screen = await Screen.open('/tablero');
    const toggle = screen.control('Menú');

    await screen.press('Menú');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    await screen.press('Usuarios');

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.url).toBe('/usuarios');
    expect(document.activeElement?.id).toBe('contenido');
    expect(screen.control('Usuarios').getAttribute('aria-current')).toBe('page');
  });

  it('skips to the content without leaving the current page', async () => {
    const screen = await Screen.open('/usuarios');

    await screen.press('Saltar al contenido');

    expect(screen.url).toBe('/usuarios');
    expect(document.activeElement?.id).toBe('contenido');
  });
});
