# Infraestructura de Nginx y Jenkins

## Estructura

```text
infra/
├── docker-compose.yml
├── certbot/
│   ├── conf/
│   │   └── .gitkeep
│   └── www/
└── nginx/
    └── conf/
        ├── app.conf
        └── jenkins.conf
```

## Archivos y carpetas

### `infra/docker-compose.yml`

Define los contenedores de infraestructura:

- **`nginx`** publica los puertos 80 y 443 del VPS y carga las configuraciones de `nginx/conf`. También monta el webroot de Certbot y los certificados. Se conecta a la red Docker externa `red_publica` para comunicarse con los servicios de la aplicación y con Jenkins.
- **`jenkins`** ejecuta Jenkins y conserva sus datos en el volumen Docker `jenkins_home`. Expone los puertos 8080 y 50000 dentro de la red Docker, sin publicarlos directamente en el VPS.

### `infra/nginx/conf/app.conf`

Configura el proxy inverso para `enlace-1755.tech`. En HTTP permite las solicitudes de validación de Let's Encrypt y redirige el resto del tráfico a HTTPS. En HTTPS enruta las solicitudes de `/api` y `/uploads` al backend, y las demás al frontend. Usa el certificado asociado a `enlace-1755.tech`.

### `infra/nginx/conf/jenkins.conf`

Configura el proxy inverso para `jenkins-ds2.enlace-1755.tech`. En HTTP permite la validación de Let's Encrypt y redirige el resto a HTTPS. En HTTPS reenvía las solicitudes a Jenkins por el puerto interno 8080, incluye encabezados y soporte para WebSockets, y referencia el certificado asociado a `enlace-1755.tech`.

### `infra/certbot/www/`

Es el webroot compartido para los desafíos HTTP-01 de Let's Encrypt. Certbot coloca aquí los archivos temporales de validación y Nginx los sirve desde `/var/www/certbot`.

### `infra/certbot/conf/`

Almacena la configuración y los certificados de Let's Encrypt en el VPS. Nginx los monta como `/etc/letsencrypt` en modo de solo lectura. El archivo `.gitkeep` conserva la carpeta en el repositorio cuando todavía está vacía; no contiene certificados.
