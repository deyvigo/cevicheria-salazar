# Guía de despliegue en el VPS

Pasos y requisitos para publicar la app de Salazar SAC. Complementa [diagrama-de-despliegue.md](diagrama-de-despliegue.md), que describe la arquitectura. El dominio definitivo es `cevicheria-salazar.site`; por ahora el despliegue sirve como entorno de demostración.

## Arquitectura de dominios

| Dominio | Destino |
|---|---|
| `cevicheria-salazar.site` | Frontend en Cloudflare Pages (dominio raíz) |
| `api.cevicheria-salazar.site` | API Spring Boot en el VPS (Traefik, puerto 8080) |
| `media.cevicheria-salazar.site` | Imágenes de platos, endpoint web de Garage (puerto 3902) |
| `dash-t.cevicheria-salazar.site` | Dashboard de Traefik (protegido con autenticación) |

Las cookies de sesión son `Secure` y `SameSite=Strict`, así que el frontend y la API deben estar en el mismo sitio (mismo dominio registrable). Un dominio `*.pages.dev` no funciona porque las cookies no viajarían a la API.

DNS necesario:

- `api`, `media` y `dash-t`: registros A hacia la IP del VPS.
- Dominio raíz: lo gestiona Cloudflare Pages al añadirlo como dominio personalizado (ver [Frontend en Cloudflare Pages](#frontend-en-cloudflare-pages)).

Como el frontend usa el dominio raíz, los nameservers del dominio están en Cloudflare (un CNAME en el apex no funciona bien en otros proveedores como Namecheap). Los registros se crean en el DNS de Cloudflare:

| Tipo | Nombre | Valor | Proxy |
|---|---|---|---|
| A | `api` | IP del VPS | Solo DNS |
| A | `media` | IP del VPS | Solo DNS |
| A | `dash-t` | IP del VPS | Solo DNS |
| CNAME | `@` | `<proyecto>.pages.dev` | Lo crea Pages al añadir el dominio |

## Archivos de despliegue del repositorio

- `backend/Dockerfile`: multi-stage (Maven + Java 21) que genera la imagen de la API. No se compila en el servidor: la publica GitHub Actions (ver [Imagen de la API](#imagen-de-la-api)).
- `docker-compose.prod.yml`: base del despliegue, independiente del proxy. Define `api`, `postgres` (PostGIS), `redis`, `garage` y `garage-init` (contenedor de un solo uso que inicializa Garage) en una red interna, sin puertos publicados. Todas las imágenes vienen de GitHub Container Registry, salvo Redis y Garage, que son las oficiales.
- `docker-compose.traefik.yml`: override que suma la red externa `proxy` de Traefik y sus etiquetas a `api` y `garage` (con `API_DOMAIN`, `MEDIA_DOMAIN` y `TRAEFIK_CERT_RESOLVER`, por defecto `letsencrypt`; el entrypoint debe llamarse `websecure`). Postgres, Redis y la API S3 de Garage siguen sin ruta pública. Con otro proxy se reemplaza este archivo por uno equivalente, sin tocar la base.
- `docker-compose.demo.yml`: override para un servidor de prueba con platos y fotos de ejemplo (ver [Servidor de prueba (demo)](#servidor-de-prueba-demo)).
- `docker/garage/garage.prod.toml`: configuración de Garage para el VPS, con la API de administración habilitada solo dentro de la red de Docker.
- `docker/garage/init/`, `docker/postgres/` y `seed-images/`: los `Dockerfile` de las imágenes `garage-init`, `postgis` y `seed-images` (ver [Imágenes de infraestructura](#imágenes-de-infraestructura)).

Los pagos en línea con Mercado Pago (HU-19) necesitan las variables `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET` y `APP_PUBLIC_API_URL` (ver [Mercado Pago](#mercado-pago)). Sin ellas la API arranca igual, pero crear un pedido en línea responde `502`.

## Requisitos previos del VPS

- Docker y Docker Compose instalados.
- Con el override de Traefik: Traefik corriendo con Let's Encrypt y una red Docker llamada `proxy`.
- Firewall con solo los puertos 22, 80 y 443 abiertos. Docker salta `ufw` al publicar puertos; por eso Postgres, Redis y Garage S3 no llevan `ports:`.
- Servidor x86-64 (amd64): la imagen de la API se publica solo para esa arquitectura. Como no se compila en el servidor, basta la memoria para correr la API, PostgreSQL, Redis y Garage.
- Actualizar: ver [Publicar cambios](#publicar-cambios).

## Variables de entorno de la API

Archivo `.env` en la raíz del repositorio clonado en el VPS (junto a `docker-compose.prod.yml`), nunca en git.

```
COMPOSE_FILE=docker-compose.prod.yml:docker-compose.traefik.yml
API_IMAGE_TAG=latest
INFRA_IMAGE_TAG=latest
API_DOMAIN=api.cevicheria-salazar.site
MEDIA_DOMAIN=media.cevicheria-salazar.site
TRAEFIK_CERT_RESOLVER=letsencrypt

SPRING_PROFILES_ACTIVE=prod
SERVER_FORWARD_HEADERS_STRATEGY=framework

DB_URL=jdbc:postgresql://postgres:5432/salazar
DB_USERNAME=salazar
DB_PASSWORD=<aleatoria>
REDIS_HOST=redis
REDIS_PORT=6379

APP_JWT_SECRET=<mínimo 32 caracteres>
APP_CORS_ALLOWED_ORIGINS=https://cevicheria-salazar.site
APP_FRONTEND_URL=https://cevicheria-salazar.site

STORAGE_ENDPOINT=http://garage:3900
STORAGE_REGION=garage
STORAGE_ACCESS_KEY=<clave de Garage>
STORAGE_SECRET_KEY=<secreto de Garage>
STORAGE_BUCKET=platos
STORAGE_PUBLIC_BASE_URL=https://media.cevicheria-salazar.site
GARAGE_RPC_SECRET=<64 caracteres hex>
GARAGE_ADMIN_TOKEN=<64 caracteres hex>

APP_DEFAULT_ADMIN_EMAIL=<correo del administrador>
APP_DEFAULT_ADMIN_PASSWORD=<8+ caracteres, letras y números>

GOOGLE_OAUTH_CLIENT_ID=
GOOGLE_OAUTH_CLIENT_SECRET=

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=
SMTP_PASSWORD=<contraseña de aplicación>
SMTP_FROM=

MP_ACCESS_TOKEN=<access token de Mercado Pago>
MP_WEBHOOK_SECRET=<clave secreta del webhook>
APP_PUBLIC_API_URL=https://api.cevicheria-salazar.site

# Opcionales: solo valores iniciales hasta que se guarde "Datos del negocio" en el panel
APP_COMPLAINTS_EMAIL=<correo del negocio que recibe los reclamos>
APP_BUSINESS_LEGAL_NAME="<razón social>"
APP_BUSINESS_RUC=<RUC>
APP_BUSINESS_ADDRESS="<dirección>"
```

Notas:

- El carrusel de la página de inicio empieza sin fotos en producción: hay que subir las primeras desde el panel, en **Carrusel de inicio** (HU-64). Mientras tanto, el hero se ve con su fondo oscuro, el título y el acceso a la carta.
- Los datos del negocio (pie de página y Hoja de Reclamación) y el correo que recibe el aviso de cada hoja del Libro de Reclamaciones se editan en el panel, en **Datos del negocio** (HU-63). `APP_COMPLAINTS_EMAIL` y `APP_BUSINESS_*` solo se usan mientras esa sección no se haya guardado nunca (los valores con espacios van entre comillas dobles); después ya no tienen efecto. Sin correo, las hojas se guardan y el consumidor recibe su copia, pero el negocio no recibe el aviso. La API limita los envíos por IP usando `X-Forwarded-For` de Traefik (`server.forward-headers-strategy: native`).

- `COMPOSE_FILE` hace que `docker compose` combine la base con el override de Traefik sin repetir `-f docker-compose.prod.yml -f docker-compose.traefik.yml` en cada comando. `API_DOMAIN`, `MEDIA_DOMAIN` y `TRAEFIK_CERT_RESOLVER` solo los usa ese override.
- `SERVER_FORWARD_HEADERS_STRATEGY=framework` es imprescindible: sin él, detrás de un proxy inverso Spring arma el `redirect_uri` de Google con `http://` y Google lo rechaza.
- `INFRA_IMAGE_TAG` elige la etiqueta de las imágenes `garage-init`, `postgis` y `seed-images`, igual que `API_IMAGE_TAG` con la API.
- Generar secretos: `openssl rand -base64 48` para `APP_JWT_SECRET` y `DB_PASSWORD`; `openssl rand -hex 32` para `GARAGE_RPC_SECRET` y `GARAGE_ADMIN_TOKEN`.
- Clave de Garage: `STORAGE_ACCESS_KEY=GK$(openssl rand -hex 12)` y `STORAGE_SECRET_KEY=$(openssl rand -hex 32)`; el contenedor `garage-init` la importa.
- En producción `APP_DEFAULT_ADMIN_EMAIL` y `APP_DEFAULT_ADMIN_PASSWORD` son obligatorias: sin ellas la API no arranca. Cambiar la contraseña tras el primer acceso.
- El perfil `prod` no carga `db/dev`, así que los datos de ejemplo no llegan a producción. Solo un servidor de prueba los carga, con el perfil `demo` (ver [Servidor de prueba (demo)](#servidor-de-prueba-demo)).

## Google OAuth

1. En Google Cloud Console, crear un proyecto y abrir **APIs y servicios > Pantalla de consentimiento de OAuth**.
2. Tipo de usuario **Externo**, con nombre de la app y correo de soporte.
3. Scopes: `openid`, `email`, `profile`.
4. En modo "Pruebas" solo entran los usuarios de prueba añadidos. Para abrirlo al público, **publicar** la app; con estos scopes básicos no exige verificación.
5. **Credenciales > Crear credenciales > ID de cliente de OAuth**, tipo **Aplicación web**.
6. **URI de redireccionamiento autorizado**: `https://api.cevicheria-salazar.site/login/oauth2/code/google` (ruta por defecto de Spring Security, debe coincidir exactamente).
7. Orígenes autorizados de JavaScript (opcional): `https://cevicheria-salazar.site`.
8. Copiar el ID y el secreto a `GOOGLE_OAUTH_CLIENT_ID` y `GOOGLE_OAUTH_CLIENT_SECRET`.

Para probar en local, añadir también `http://localhost:8080/login/oauth2/code/google`.

## SMTP

- Con Gmail: activar la verificación en dos pasos y crear una **contraseña de aplicación**; esa va en `SMTP_PASSWORD`.
- Puerto 587 con STARTTLS. El puerto 25 suele estar bloqueado en los VPS.
- `SMTP_FROM` debe ser la misma cuenta, porque Gmail reescribe otros remitentes.
- Para un negocio real conviene un proveedor transaccional (Resend, Brevo, Amazon SES): los correos de Gmail llegan más a spam y el límite diario es bajo.

## Garage

No hay pasos manuales: `docker compose up -d` levanta `garage-init`, que usa la API de administración de Garage (`GARAGE_ADMIN_TOKEN`) para asignar el layout del nodo (20 GB), importar la clave de la aplicación, crear el bucket `platos`, darle permisos de lectura y escritura, activar el modo web y añadir el alias `MEDIA_DOMAIN`. Es idempotente: corre en cada `up -d` y termina sin cambios si todo ya existe. La API espera a que termine bien. Si algo falla, `docker compose logs garage-init`.

Traefik enruta `media.cevicheria-salazar.site` al puerto 3902 de Garage. La API usa el puerto 3900 por la red interna de Docker.

## Imagen de la API

El workflow `.github/workflows/backend.yml` construye la imagen con `backend/Dockerfile` después de que pasan los tests unitarios y de integración. En cada push a `deploy` la publica en GitHub Container Registry como `ghcr.io/deyvigo/cevicheria-salazar/api`, con las etiquetas `latest` y `sha-<commit>`. En los PR solo se construye, para comprobar el `Dockerfile`, sin publicar; en `develop` y en las ramas `feature/` no corre, porque ya lo cubre el PR. Igual que los tests, el workflow solo corre si cambió `backend/`, así que un merge sin cambios en el backend no genera una imagen nueva y `latest` sigue siendo la última publicada.

`API_IMAGE_TAG` en el `.env` elige la etiqueta que usa el servidor: `latest` (lo habitual, también en un servidor de prueba) o `sha-<commit>` para fijar una versión exacta (por ejemplo, para volver a la anterior si algo falla).

La primera vez que se publica, el paquete queda privado. Para que el servidor la descargue sin credenciales, en GitHub: **Packages > api > Package settings > Change visibility > Public** (el repositorio ya es público). Si se prefiere privado, en el servidor `docker login ghcr.io` con un token personal con permiso `read:packages`.

## Imágenes de infraestructura

El workflow `.github/workflows/infra-images.yml` construye tres imágenes pequeñas, con el mismo esquema que la de la API (solo construye en los PR y publica `latest` y `sha-<commit>` en cada push a `deploy`, y solo corre si cambiaron sus carpetas):

| Imagen | Carpeta | Para qué |
|---|---|---|
| `ghcr.io/deyvigo/cevicheria-salazar/garage-init` | `docker/garage/init/` | Inicializa Garage al arrancar |
| `ghcr.io/deyvigo/cevicheria-salazar/postgis` | `docker/postgres/` | PostgreSQL 16 con PostGIS (la oficial no publica arm64, y el servidor ya no la compila) |
| `ghcr.io/deyvigo/cevicheria-salazar/seed-images` | `seed-images/` | Fotos de ejemplo (platos y carrusel) y su sincronización con Garage (solo demo) |

Igual que con la API, la primera vez cada paquete queda privado: hacerlos públicos en **Packages > (paquete) > Package settings > Change visibility**.

## Servidor de prueba (demo)

Un servidor de prueba usa las mismas imágenes y suma el override `docker-compose.demo.yml`, que:

- activa el perfil `demo` de la API (`SPRING_PROFILES_ACTIVE=prod,demo`): conserva la configuración de producción y solo agrega los datos de ejemplo (platos, zonas de delivery y cupones de `db/dev`);
- levanta `seed-images`, que espera a `garage-init` y sube las fotos de `seed-images/products/` y `seed-images/hero/` (carrusel de inicio) al bucket (`s3 sync --size-only`, sin borrar lo que se haya subido desde `/admin`).

En el `.env` del servidor de prueba:

```
COMPOSE_FILE=docker-compose.prod.yml:docker-compose.traefik.yml:docker-compose.demo.yml
```

Producción real no incluye ese archivo en `COMPOSE_FILE`, así que no recibe datos ni fotos de ejemplo.

## Publicar cambios

La rama `deploy` es la que corre en producción. Los tests corren en GitHub Actions (CI) en cada push y PR, y el PR hacia `deploy` debe tener los checks en verde antes de mergear; al mergearlo se publica la imagen `latest` de la API (ver [Imagen de la API](#imagen-de-la-api)).

1. Verificar en `develop` lo que se publica (`./mvnw test`, `pnpm test --run`, `pnpm build`).
2. Abrir un PR de `develop` hacia `deploy` y mergearlo.
3. Frontend: Cloudflare Pages compila y publica solo al mergear.
4. Backend: cuando el workflow de la rama `deploy` termina en verde, en el VPS `git pull` (rama `deploy`, por los archivos de Compose y Garage), `docker compose pull` y `docker compose up -d` (los archivos los toma de `COMPOSE_FILE`). Las migraciones Flyway se aplican al arrancar. `api`, `garage-init` y `seed-images` llevan `pull_policy: always`, así que `up -d` ya descarga la última imagen aunque la etiqueta (`latest`) no cambie; por eso basta con el botón **Deploy** en herramientas como Dokploy, que solo ejecutan `up -d`. `postgres` no lo lleva, para que la base no se reinicie sola cuando se publique una imagen nueva: se actualiza a propósito con `docker compose pull postgres`.
5. Si los cambios añaden variables de entorno, agregarlas antes al `.env` del VPS; sin ellas la API puede no arrancar. Garage no necesita pasos manuales: `garage-init` corre solo en cada `up -d`.

## Frontend en Cloudflare Pages

1. Crear un proyecto de Pages conectado al repositorio de GitHub, con `deploy` como rama de producción (cada merge a `deploy` publica el frontend).
2. Configuración de compilación:
   - Directorio raíz: `frontend`
   - Comando: `pnpm build`
   - Directorio de salida: `dist`
3. Variable de entorno: `VITE_API_URL=https://api.cevicheria-salazar.site/api` (se fija en la compilación, hay que recompilar si cambia).
4. Opcional: `VITE_MAP_TILE_URL` si no se usa OpenStreetMap.
5. Los datos del negocio ya no son variables del frontend: se cargan desde la API (ver **Datos del negocio** en el panel). Si el proyecto tenía `VITE_BUSINESS_*`, se pueden borrar; el teléfono y el horario que estaban ahí hay que escribirlos una vez en el panel.
6. Tras el primer despliegue, Pages entrega una URL `<proyecto>.pages.dev`. En el proyecto, ir a **Custom domains > Set up a custom domain** y escribir `cevicheria-salazar.site`.
7. Como el DNS está en Cloudflare, Pages crea el registro del dominio raíz por su cuenta, valida el dominio y emite el certificado; suele tardar unos minutos.

## Protección con Cloudflare (fase posterior)

Esta sección es un paso posterior al despliegue inicial: no es necesaria para publicar la app y se puede hacer cuando ya funcione todo lo anterior.

Con la configuración inicial (registros solo DNS para el VPS), solo el frontend pasa por la red de Cloudflare y recibe su protección DDoS básica. `api`, `media` y `dash-t` apuntan directo a la IP del VPS (registros solo DNS), así que no pasan por esos filtros ni por las funciones de zona (Bot Fight Mode, WAF, rate limiting).

Para proteger también el VPS:

1. El dominio ya está en Cloudflare con sus nameservers, así que no hace falta moverlo.
2. En el DNS de Cloudflare, activar el proxy (nube naranja) en `api`, `media` y `dash-t`. El registro del dominio raíz hacia Pages se mantiene.
3. Poner el modo SSL/TLS en **Full (strict)**.
4. Activar Bot Fight Mode y una regla de rate limiting para `/api/auth/*`, que protege el login.
5. En el firewall del VPS, permitir los puertos 80 y 443 solo desde los [rangos IP de Cloudflare](https://www.cloudflare.com/ips/). Si no, quien conozca la IP real del VPS salta la protección.
6. En Traefik, confiar en las cabeceras de Cloudflare (`forwardedHeaders.trustedIPs` en los entrypoints) para ver la IP real del cliente.

Consideraciones:

- El panel de administración mantiene abierta una conexión SSE (`/api/admin/orders/events`, HU-32). La API envía un latido cada 25 segundos, por debajo del límite de inactividad de Cloudflare (100 s). Si una respuesta larga llegara cortada o con retraso, revisar que ningún middleware de Traefik comprima o almacene en búfer las respuestas de `api.`.
- Let's Encrypt con desafío HTTP sigue funcionando detrás del proxy mientras el puerto 80 sea accesible.
- El plan gratuito limita las subidas a 100 MB; las imágenes tienen un máximo de 5 MB, así que no afecta.
- El proxy no cambia el comportamiento de `SameSite=Strict`, porque el dominio raíz y `api` siguen en el mismo sitio.
- La protección contra fuerza bruta del login (Redis) es una capa propia de la API, independiente de Cloudflare.

## Operación

- Volúmenes persistentes para `postgis_data` y `garage_data`.
- Copia de seguridad diaria con `pg_dump` (cron), guardada fuera del VPS. Las imágenes de Garage también necesitan copia.
- Revisar si `/swagger-ui.html` debe quedar público en producción.

## Orden sugerido

1. DNS de `api`, `media` y `dash-t` (el dominio raíz lo configura Pages en el paso 6).
2. Google Cloud Console y contraseña SMTP.
3. Clonar el repositorio en el VPS (rama `deploy`).
4. Crear el `.env` en la raíz.
5. `docker compose pull` y `docker compose up -d` (con `COMPOSE_FILE` en el `.env`); `garage-init` deja Garage listo solo.
6. Proyecto de Cloudflare Pages con `VITE_API_URL`.
7. Pruebas: login normal, login con Google, correo de recuperación, subir una imagen.

## Mercado Pago

Los pagos en línea usan Checkout Pro: el cliente paga en la página de Mercado Pago (puede hacerlo como invitado) y Mercado Pago avisa a la API por un webhook.

1. En el [panel de desarrolladores de Mercado Pago](https://www.mercadopago.com.pe/developers/panel) crear una aplicación de tipo Checkout Pro. Las credenciales de **prueba** y las de **producción** son distintas; el `MP_ACCESS_TOKEN` y el `MP_WEBHOOK_SECRET` deben ser del mismo entorno.
2. En la sección Webhooks de la aplicación, dar de alta la URL `https://<API_DOMAIN>/api/payments/mercadopago/webhook` con el evento de **Pagos**, y copiar la **clave secreta** a `MP_WEBHOOK_SECRET`. La API también envía esta URL en cada preferencia (`notification_url`, a partir de `APP_PUBLIC_API_URL`), por lo que la del panel solo sirve de respaldo.
3. `APP_PUBLIC_API_URL` debe ser la URL pública HTTPS de la API, sin barra final. Traefik ya la expone; el webhook no requiere sesión y se protege solo con la firma.
4. El `MP_ACCESS_TOKEN` es el de la cuenta del negocio; hay que confirmar con Salazar SAC qué medios de pago habilita su cuenta (tarjetas, Yape, etc.). La API excluye los medios diferidos (efectivo en agente, depósito), porque un pedido de comida no puede esperar horas a un pago.
5. **Probar en desarrollo**: Mercado Pago no puede llamar a `localhost`. Para ver llegar los avisos reales, exponer el backend con un túnel (por ejemplo `cloudflared tunnel --url http://localhost:8080`) y poner su URL en `APP_PUBLIC_API_URL`; usar credenciales y usuarios de prueba. Sin túnel el flujo se puede probar con los tests automáticos, que simulan la pasarela.
6. Los pedidos sin pagar vencen a los 30 minutos (más 2 de margen) y liberan su stock. Un pago aprobado que llega con el pedido ya vencido, o por un importe distinto, queda marcado en `payments.needs_review` y no reactiva el pedido: hay que revisarlo y, si corresponde, reembolsarlo desde el panel de Mercado Pago.
