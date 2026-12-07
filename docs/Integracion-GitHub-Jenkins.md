
# Integración del repositorio PQRS con Jenkins

## 1. Conexión con el repositorio

El trabajo `PQRS-CI-CD` de Jenkins obtiene el código fuente desde el repositorio:

`https://github.com/enlace-1755/pqrs-devops.git`

La rama configurada para la ejecución es:

`feature/jenkins-pipeline`

El archivo de definición del pipeline se encuentra en la raíz del repositorio y se llama `Jenkinsfile`.

## 2. Configuración de credenciales

El repositorio es público y Jenkins está configurado con la opción de credenciales `- none -` para obtener el código fuente.

No se almacenan ni se incluyen contraseñas, tokens u otros secretos en esta documentación. Si el repositorio pasa a ser privado, será necesario configurar en Jenkins una credencial de GitHub apropiada y seleccionarla en la configuración del repositorio.

## 3. Configuración del webhook

Se configuró un webhook en GitHub para notificar a Jenkins cuando se realiza un `push`.

- **URL pública de Jenkins:** `https://jenkins-ds2.enlace-1755.tech/`
- **Endpoint del webhook:** `https://jenkins-ds2.enlace-1755.tech/github-webhook/`
- **Evento configurado:** `push`
- **Activación en Jenkins:** `GitHub hook trigger for GITScm polling`

La integración se verificó al realizar un push a la rama configurada. Jenkins registró la ejecución como iniciada por GitHub.

## 4. Configuración del trabajo Pipeline

El trabajo `PQRS-CI-CD` está configurado con:

- **Definición:** Pipeline script from SCM
- **SCM:** Git
- **Repositorio:** `https://github.com/enlace-1755/pqrs-devops.git`
- **Rama:** `*/feature/jenkins-pipeline`
- **Script Path:** `Jenkinsfile`

## 5. Etapa Checkout

Durante la etapa `Checkout`, Jenkins obtiene el código fuente del repositorio y cambia a la revisión correspondiente a la rama configurada.

La consola de la ejecución muestra el repositorio consultado, la rama y el commit obtenido. Esto permite comprobar qué versión del código se utilizó en el pipeline.

## 6. Evidencias

Adjuntar las siguientes capturas:

1. Configuración del repositorio y del Pipeline en Jenkins.
2. Configuración del webhook en GitHub, mostrando el evento `push` y la URL (sin mostrar secretos).
3. Consola de Jenkins donde se vea `Started by GitHub push`.
4. Consola donde se vea la etapa `Checkout` y la revisión descargada.
5. Resultado final de la ejecución del pipeline.
