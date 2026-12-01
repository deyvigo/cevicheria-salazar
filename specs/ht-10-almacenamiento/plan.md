# Plan: HT-10 — Almacenamiento de imágenes compatible con S3 (Garage)

`spec.md` en estado Clarificada.

## Backend

### Dependencias

- Quitar `io.minio:minio` y la propiedad `minio.version` del `pom.xml`.
- Agregar `software.amazon.awssdk:bom` en `dependencyManagement` y `software.amazon.awssdk:s3` (sin versión) en `dependencies`. Versión del BOM: la del spike, 2.55.14.

### Configuración

- **`StorageProperties`** (record `@ConfigurationProperties("app.storage")`): `endpoint`, `region`, `accessKey`, `secretKey`, `bucket`, `publicBaseUrl`. Reemplaza los `@Value` sueltos de `MinioConfig` y de `ImageUrlResolver`.
- **`StorageConfig`** (reemplaza `MinioConfig`, `common/config`): bean `S3Client` con los tres ajustes que exige Garage, cada uno con un comentario del porqué:
  ```java
  S3Client.builder()
      .endpointOverride(URI.create(properties.endpoint()))
      .region(Region.of(properties.region()))
      .credentialsProvider(StaticCredentialsProvider.create(
              AwsBasicCredentials.create(properties.accessKey(), properties.secretKey())))
      .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build())
      // Garage rejects the checksum headers the SDK sends by default since 2.30
      .requestChecksumCalculation(RequestChecksumCalculation.WHEN_REQUIRED)
      .responseChecksumValidation(ResponseChecksumValidation.WHEN_REQUIRED)
      .build();
  ```
  Con un `@PreDestroy`/`destroyMethod` implícito (`close()`) el cliente se cierra con el contexto.
- **`application.yml`**: el bloque `app.minio` pasa a `app.storage`:
  ```yaml
  storage:
    endpoint: ${STORAGE_ENDPOINT:http://localhost:3900}
    region: ${STORAGE_REGION:garage}
    access-key: ${STORAGE_ACCESS_KEY:}
    secret-key: ${STORAGE_SECRET_KEY:}
    bucket: ${STORAGE_BUCKET:platos}
    # Browser-facing prefix; the bucket is not part of the path when served by Garage's web mode
    public-base-url: ${STORAGE_PUBLIC_BASE_URL:http://platos.web.garage.localhost:3902}
  ```
- **`ImageUrlResolver`**: recibe `StorageProperties` y devuelve `{publicBaseUrl sin "/" final}/{path sin "/" inicial}`. El bucket ya no interviene.
- **`.env.example`**: se reemplazan las `MINIO_*` por `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `STORAGE_BUCKET`, `STORAGE_PUBLIC_BASE_URL` y `GARAGE_RPC_SECRET`; las tres secretas quedan vacías (las genera `dev.sh`).
- Comentario de `ProductImage.path` y `package-info` de `config`: "MinIO" pasa a "object storage".

### Base de datos

Sin migraciones. Cambia `db/dev/R__sample_products.sql` (solo desarrollo): borra las filas de ejemplo anteriores (`path` con prefijo `seed/` o `seed-images/`, nunca las subidas desde `/admin`, que van a `products/`) y vuelve a insertar una lista explícita de plato → `seed-images/products/<slug>-<n>.webp`.

## Infraestructura de desarrollo

### `docker-compose.dev.yml`

El servicio `minio` y el volumen `minio_dev_data` se reemplazan por:

```yaml
garage:
  image: dxflrs/garage:v1.0.1
  environment:
    GARAGE_RPC_SECRET: ${GARAGE_RPC_SECRET:?run ./scripts/dev.sh}
  ports:
    - "3900:3900"   # S3 API
    - "3902:3902"   # public web endpoint
  volumes:
    - ./docker/garage/garage.toml:/etc/garage.toml:ro
    - garage_dev_data:/var/lib/garage
```

`docker/garage/garage.toml` (commiteado, sin secretos: `rpc_secret` llega por `GARAGE_RPC_SECRET`): `replication_factor = 1`, `db_engine = "lmdb"`, `s3_region = "garage"`, `[s3_api] root_domain = ".s3.garage.localhost"`, `[s3_web] root_domain = ".web.garage.localhost"`, y el puerto de administración sin publicar.

### Servicio `garage-init` (idempotente)

Imagen propia en `docker/garage/init/` (Alpine con `curl` y `jq`, script `init.sh`). Configura Garage por su API de administración (`http://garage:3903`, `Authorization: Bearer $GARAGE_ADMIN_TOKEN`). El puerto 3903 no se publica: solo se usa dentro de la red del compose. Pasos:

1. Espera a que `GET /v1/status` responda.
2. Si el nodo no tiene rol, `POST /v1/layout` (zona `dc1`, capacidad `GARAGE_CAPACITY_BYTES`, por defecto 1 GB) y `POST /v1/layout/apply` con la versión siguiente.
3. Si la clave no existe (`GET /v1/key?id=...` distinto de `200`), `POST /v1/key/import` con `STORAGE_ACCESS_KEY` y `STORAGE_SECRET_KEY`.
4. Si el bucket no existe (`GET /v1/bucket?globalAlias=platos` distinto de `200`), `POST /v1/bucket`.
5. `POST /v1/bucket/allow` (lectura, escritura y dueño para la clave) y `PUT /v1/bucket?id=...` con `websiteAccess` habilitado (ya idempotentes).
6. Si se define `MEDIA_DOMAIN`, agrega ese alias global al bucket (producción usa este mismo contenedor, publicado como imagen).

### Servicio `seed-images`

Contenedor `amazon/aws-cli` en la red del compose, que depende de que `garage-init` termine bien (`service_completed_successfully`). Hace `s3 sync` de `seed-images/products/` contra `http://garage:3900` hacia `s3://platos/seed-images/products/`: con `--size-only` solo sube las fotos nuevas o que cambiaron de peso (git reescribe la fecha de los archivos al clonar, cambiar de rama o hacer `pull`, y sin esa opción se volverían a subir todas), y no usa `--delete`, para no tocar las imágenes subidas desde `/admin`.

### `scripts/dev.sh`

- Antes de levantar contenedores, crea `backend/.env` si falta y genera `GARAGE_RPC_SECRET`, `STORAGE_ACCESS_KEY` (`GK` + 24 hex) y `STORAGE_SECRET_KEY` (64 hex) cuando estén vacíos; además agrega al `.env` existente las claves `STORAGE_*` que le falten tomándolas de `.env.example`.
- Genera también `GARAGE_ADMIN_TOKEN` (64 hex) si falta, levanta `postgres redis garage`, ejecuta `docker compose run --rm --no-deps --build garage-init` y luego `run --rm --no-deps seed-images` (uno por uno, para que la salida y el código de error lleguen al script) y detiene `garage` junto con los otros al salir.

## Pruebas

- **`StorageConfigTest`** (unitaria): el cliente construido usa path-style y checksums `WHEN_REQUIRED` (a través de la configuración del builder o de una petición simulada). Es la red de seguridad contra una actualización del SDK.
- **`StorageIT`** (Testcontainers, `*IT`): levanta `dxflrs/garage:v1.0.1`, lo inicializa con `execInContainer("/garage", ...)`, sube/lee/consulta/borra un objeto con el `S3Client` del contexto y descarga el mismo objeto sin credenciales por el puerto web con `Host: platos.web.garage.localhost`. Incluye una segunda comprobación con un alias de bucket de dominio completo (`media.test`) para el caso de producción.
- **`ImageUrlResolverTest`**, **`CatalogServiceTest`** y **`CatalogControllerIT`** se actualizan al formato `{base}/{path}`.

## Seguridad

- Ninguna credencial ni el `rpc_secret` se commitea; salen de `backend/.env` (ignorado por git) generado por `dev.sh`.
- El puerto de administración de Garage (`3903`) no se publica; solo el S3 (`3900`) y el web público (`3902`), ambos enlazados a localhost en desarrollo.
- El bucket expone lectura pública solo por el modo web; la API S3 anónima sigue respondiendo `403`.
- La clave de aplicación tiene permisos solo sobre el bucket de platos.

## Decisiones

- **SDK de AWS en vez de `io.minio`**: ata el código al protocolo S3 y no a un proveedor; el cliente de MinIO además no estaba usado por ninguna clase.
- **Servicio `garage-init` con la API de administración**: la imagen de Garage no trae shell, así que la inicialización no puede ir dentro de ella. Al principio era un script en el host con `docker compose exec garage /garage`; se pasó a un contenedor propio que habla con la API de administración para no depender del repo ni del host, y poder reutilizarlo al desplegar con imágenes.
- **Credenciales generadas, no fijas**: coherente con `APP_JWT_SECRET` y con la regla de no commitear secretos.
- **Fotos de ejemplo fuera de las imágenes Docker**: viven en `seed-images/products/` y se sincronizan con el bucket; no entran en la imagen del backend ni en la de Garage, así que cambiar una foto no obliga a reconstruir nada. La clave en el bucket es la misma ruta del repo y `product_images.path` guarda solo esa ruta relativa, por lo que el seed SQL no depende del entorno (`ImageUrlResolver` antepone `app.storage.public-base-url`). Al principio se usaba una sola foto (`frontend/public/background.jpg`) para todos los platos.
- **Sin cambios en el frontend**: la URL llega completa en `imageUrl`; el cambio de proveedor es invisible para la pantalla.

## Impacto en docs/

- `docs/diagrama-de-arquitectura.md` y `docs/diagrama-de-despliegue.md`: MinIO pasa a Garage (almacenamiento S3 de imágenes; Traefik enruta `media.cevicheria-salazar.com` al puerto web `:3902`; volumen `garage_data`; la API habla con él por S3 en `:3900`).
- `docs/diagrama-de-base-de-datos.md`: "MinIO" pasa a "almacenamiento de objetos" en `product_images`.
- `AGENTS.md`: stack, entorno local (ahora levanta Garage; se elimina la nota de que MinIO está bloqueado), reglas de backend.
- `specs/ht-09-entorno/spec.md`: se cierra la excepción de MinIO apuntando a esta historia.
- Las imágenes `docs/images/*.png` las actualiza quien mantiene los diagramas (fuera de este cambio).
