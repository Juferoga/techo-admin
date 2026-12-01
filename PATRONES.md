# Patrones

Los identificadores son los de la bibliografía del proyecto, `arquitectura/referencias.md` del
repositorio `techo`, y cada uno enlaza la misma dirección que allí. Las fuentes se abrieron de nuevo el
2026-12-01.

| Patrón | Dónde está | Por qué |
| --- | --- | --- |
| Backend for Frontend, del lado del cliente | `src/app/core/api/query.ts`, `API_ROOT`; `src/app/core/api/api.interceptor.ts`, `apiInterceptor` | La consola solo consume `admin-api`, el backend de esta experiencia, por su mismo origen y se identifica con `X-Client: admin`. El backend vive en otro repositorio. Matiz: para una interfaz solo web, el autor lo ve justificado cuando hay bastante agregación en el servidor, y duda sobre poner allí asuntos de perímetro como la autenticación. [BFF-NEWMAN](https://samnewman.io/patterns/architectural/bff/) |
| Gateway, objeto de acceso a un sistema externo | `BuildingsApi`, `UnitsApi`, `LeasesApi`, `RatesApi`, `InvoicesApi`, `MaintenanceApi` y `UsersApi`, en los archivos `*.api.ts` de `src/app/features` | Concentran las rutas y los cuerpos de `admin-api` en términos de la consola, y las pantallas de esos recursos no arman peticiones. La sesión y el tablero, de una sola lectura, usan `HttpClient` directamente. Matiz: no es el patrón API Gateway de microservicios. [FOWLER-GATEWAY](https://martinfowler.com/articles/gateway-pattern.html) |
| Facade | `src/app/core/files/presigned-upload.ts`, `PresignedUpload.upload` | Ofrece una sola operación para tres pasos: pedir el permiso, enviar el archivo al almacenamiento y registrarlo. La usan las fotos y los documentos. Matiz: una fachada puede acumular demasiadas responsabilidades; esta solo sube archivos. [GOF-FACADE](https://refactoring.guru/design-patterns/facade) |
| Observer, con la implementación de RxJS y de las señales de Angular | `src/app/core/state/loadable.ts`, `Loadable`; `src/app/core/state/submission.ts`, `Submission` | Las pantallas se actualizan al cambiar el estado de una carga o de una acción. El mecanismo de suscripción es el de las librerías, no uno propio. [GOF-OBSERVER](https://refactoring.guru/design-patterns/observer) |
| Errores en formato Problem Details, del lado del consumidor | `src/app/core/api/problem.ts`, `toProblem`; `src/app/shared/problem-alert.component.ts`, `ProblemAlertComponent` | Un solo punto convierte cualquier fallo en título, detalle, errores por campo y referencia. Matiz: la norma pide usar `type` como identificador principal; el contrato siempre envía `about:blank`, que no agrega significado al estado HTTP, y por eso la consola decide según el estado. [IETF-RFC9457](https://www.rfc-editor.org/rfc/rfc9457.html) |
| URL prefirmadas | `src/app/core/files/presigned-upload.ts`, `PresignedUpload`; `src/app/core/files/link-opener.ts`, `LinkOpener` | El navegador sube y descarga contra el almacenamiento sin conocer sus credenciales. A esas direcciones no se les agregan las cabeceras de la consola. Matiz: quien tenga la URL puede usarla, varias veces, hasta que expire. [S3-PREFIRMADAS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) |
| Endpoint de salud, comprobación superficial | `nginx/default.conf.template`, `location = /health` | Indica que nginx responde, sin consultar dependencias. Matiz: no reemplaza registros ni métricas, y la fuente pide proteger estos endpoints; en local el puerto solo se publica en `127.0.0.1`. [AZURE-HEALTH-ENDPOINT](https://learn.microsoft.com/en-us/azure/architecture/patterns/health-endpoint-monitoring) |
| Construcción multietapa | `Dockerfile`, etapas `lock`, `build`, `site-check`, `test` y `runtime` | La imagen final solo lleva nginx, la aplicación compilada, la marca y las fuentes. La etapa `test` se elige con `--target`. [DOCKER-MULTISTAGE](https://docs.docker.com/build/building/multi-stage/) |

## Decisiones

| Decisión | Dónde está | Fuente |
| --- | --- | --- |
| Una sola hoja de estilos global y sin estilos por componente, para que la política de contenido no necesite `unsafe-inline` | `src/styles.css`, `angular.json`, `nginx/default.conf.template` | Decisión propia del proyecto |
| El origen del almacenamiento llega por variable y nginx lo escribe en la política de contenido al arrancar | `Dockerfile`, etapa `site`; `nginx/default.conf.template` | Decisión propia del proyecto |
| La etapa `test` arranca nginx con los archivos de la imagen final y comprueba sus respuestas | `Dockerfile`, etapa `site-check`; `tests/nginx/check.sh` | Decisión propia del proyecto |
| El doble de `admin-api` rechaza cuerpos que no cumplan la forma del contrato | `tests/doubles/contract.ts`, `shapeViolations`; `tests/doubles/admin-api.double.ts`, `AdminApiDouble` | Decisión propia del proyecto |
| Una sesión vencida no recarga la página sola: muestra un botón para iniciar sesión, y así no hay recargas en bucle | `ProblemAlertComponent` | Decisión propia del proyecto |
| La pestaña de una descarga se abre sin acceso a la consola | `LinkOpener` | Decisión propia del proyecto |
| El contrato se crea con al menos un fiador | `src/app/features/leases/lease-create.page.ts`, `LeaseCreatePage` | Decisión propia del proyecto |
