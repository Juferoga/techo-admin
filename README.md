# techo-admin

Consola de administración de Techo, una plataforma de arriendos para estudiantes (proyecto académico, con
datos falsos). Es una aplicación Angular de componentes standalone que sirve nginx sin privilegios en el
puerto 4102. Solo habla con `admin-api`, por `/api/*` en su mismo origen.

| Pantalla | Qué puedes hacer |
| --- | --- |
| Tablero | ver unidades, cartera en mora y solicitudes de mantenimiento |
| Usuarios | consultar el directorio y filtrar por grupo |
| Edificios y unidades | crear y editar, cambiar el estado entre libre y en arreglo, subir y borrar fotos |
| Contratos | crear con fiadores, activar, terminar, aplicar el incremento por IPC, subir y descargar PDF |
| Tasas | registrar el IPC anual y la tasa de mora |
| Cuentas de cobro | consultar, generar un periodo y evaluar la mora |
| Mantenimiento | consultar solicitudes y asignar o reasignar técnico |

## Cómo se corre

Necesitas Docker con BuildKit y el repositorio `ud-manual-marca`, que entra como el contexto de
construcción `brand`. Dentro de `techo` está en `.ud-manual-marca/`:

```
docker build --build-context brand=../../.ud-manual-marca -t techo/admin:dev .
docker run --rm -p 127.0.0.1:4102:4102 --env-file .env.example techo/admin:dev
```

| Variable | Para qué | Si falta |
| --- | --- | --- |
| `PORT` | puerto en el que escucha nginx | `4102` |
| `S3_PUBLIC_ENDPOINT` | origen de las URL prefirmadas; se agrega a `connect-src` e `img-src` de la política de contenido | las fotos no se ven y no se pueden subir archivos |

La consola no hace de proxy: `/api/*` responde 404 desde su nginx. Para usarla necesitas un gateway que
envíe `/api/*` a `admin-api` sin ese prefijo, compruebe la sesión y entregue el resto a este contenedor.
En el entorno local lo hace Caddy en `https://admin.techo.localhost:8443`. Sin gateway solo verás la
pantalla de error al comprobar la sesión.

`GET /health` responde `{"status":"UP"}`.

## Cómo se prueba

```
docker build --target test --build-context brand=../../.ud-manual-marca .
```

La etapa `test` hace tres cosas y falla si alguna falla:

1. Arranca nginx con los mismos archivos de la imagen final y comprueba la salud, las cabeceras de
   seguridad, las rutas de la aplicación, la caché, las fuentes y sus licencias.
2. Revisa los tipos del código y de las pruebas.
3. Corre Jest y exige al menos 80 % de cobertura en sentencias, ramas, funciones y líneas del código
   TypeScript. Las plantillas HTML no entran en esa medida.

Las pruebas recorren la interfaz contra un doble de `admin-api` en memoria, en
`tests/doubles/admin-api.double.ts`. El doble responde 400 si un cuerpo no tiene exactamente las claves y
los tipos del contrato, o si la paginación se sale de sus límites. No reemplaza una prueba contra el
servicio real.

La imagen final se construye con el mismo comando de la sección anterior.

Si cambias `package.json`, regenera el archivo de bloqueo sin instalar nada en tu equipo:

```
docker build --target lockfile --output type=local,dest=. .
```

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `src/app/core` | contrato, errores, estado de carga, formularios, sesión y archivos |
| `src/app/shared` | componentes y formatos que usan varias pantallas |
| `src/app/features` | una carpeta por dominio, con sus pantallas y su acceso a `admin-api` |
| `tests/app` | espejo de `src/app` |
| `nginx` | plantilla del servidor |

La paginación empieza en la página 0 y pide máximo 100 elementos. La tasa de mora se escribe en
porcentaje y se envía como fracción: 2,15 % viaja como `0.0215`.

## Aviso

Proyecto académico, no es un canal oficial de la Universidad Distrital. Todos los datos son falsos. El
aviso aparece en todas las pantallas.

## Licencia

El código y el contenido propio de este repositorio se publican bajo la
[GNU General Public License, versión 2](LICENSE) (SPDX `GPL-2.0-only`).

No cubre, porque no es nuestro, lo que la construcción copia desde el contexto `brand` a la imagen. Nada
de esto se guarda en este repositorio:

- **Material de la Universidad Distrital**: la marca U. Distrital
  (`marca-digital/svg/udistrital-color.svg`), que se usa sin modificar. Su uso se rige por las normas de la
  Universidad.
- **Fuentes** Montserrat y Lato: SIL Open Font License. En la imagen, sus archivos `OFL-Montserrat.txt` y
  `OFL-Lato.txt` quedan en la misma carpeta que las fuentes.

Las dependencias de npm conservan sus propias licencias.
