# PQRS | Sistema de Peticiones, Quejas, Reclamos y Sugerencias

\<p align="center">   \<img src="[https://img.shields.io/badge/Proyecto-PQRS-2563EB?style=for-the-badge](https://img.shields.io/badge/Proyecto-PQRS-2563EB?style=for-the-badge)" alt="Proyecto PQRS">   \<img src="[https://img.shields.io/badge/Backend-NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white](https://img.shields.io/badge/Backend-NestJS-E0234E?style=for-the-badge\&logo=nestjs\&logoColor=white)" alt="NestJS">   \<img src="[https://img.shields.io/badge/Frontend-Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white](https://img.shields.io/badge/Frontend-Angular-DD0031?style=for-the-badge\&logo=angular\&logoColor=white)" alt="Angular">   \<img src="[https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white](https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge\&logo=postgresql\&logoColor=white)" alt="PostgreSQL">   \<img src="[https://img.shields.io/badge/Containers-Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white](https://img.shields.io/badge/Containers-Docker-2496ED?style=for-the-badge\&logo=docker\&logoColor=white)" alt="Docker">   \<img src="[https://img.shields.io/badge/CI%2FCD-Jenkins-D24939?style=for-the-badge&logo=jenkins&logoColor=white](https://img.shields.io/badge/CI%2FCD-Jenkins-D24939?style=for-the-badge\&logo=jenkins\&logoColor=white)" alt="Jenkins"> \</p>

\<p align="center">   \<strong>Una plataforma para centralizar, gestionar y realizar seguimiento a las solicitudes de la comunidad universitaria, desplegada mediante contenedores e integración continua.\</strong> \</p>

\<p align="center">
&#x20; \<a href="[https://enlace-1755.tech](https://enlace-1755.tech)">\<strong>Aplicación en producción: [https://enlace-1755.tech](https://enlace-1755.tech)\</strong>\</a>
\</p>

---

## 1. Sobre el proyecto

**PQRS** es un sistema de información diseñado para gestionar las Peticiones, Quejas, Reclamos y Sugerencias de la comunidad universitaria.

La plataforma facilita el registro de solicitudes, organiza su atención mediante roles y permite realizar seguimiento a cada caso. Su arquitectura está organizada en componentes desacoplados, contenerizados y automatizados mediante prácticas DevOps (CI/CD).

### Objetivos principales

- Centralizar el registro y seguimiento de solicitudes de la comunidad universitaria.
- Proteger la información mediante autenticación JWT y control de acceso basado en roles.
- Organizar los servicios de la aplicación mediante Docker y Docker Compose.
- Automatizar la construcción y validación del código mediante pruebas unitarias.
- Construir imágenes Docker y facilitar el despliegue continuo mediante Jenkins y GitHub Webhooks.

## 2. Arquitectura tecnológica

El proyecto está organizado en componentes independientes que trabajan conjuntamente para ofrecer los servicios de la plataforma.

| Componente           | Tecnología                       | Responsabilidad                                                                     |
| :------------------- | :------------------------------- | :---------------------------------------------------------------------------------- |
| Frontend             | Angular 21 + Node.js 22          | Interfaz de usuario. Contenedor `pqrs_frontend`.                                    |
| Backend              | NestJS 11 + TypeORM + Node.js 22 | API REST, lógica de negocio y migraciones. Contenedor `pqrs_backend`.               |
| Base de datos        | PostgreSQL 16 Alpine             | Persistencia relacional. Contenedor `pqrs_postgres`.                                |
| Contenedores         | Docker y Docker Compose          | Aislamiento, redes, volúmenes y orquestación.                                       |
| Proxy inverso        | Nginx                            | Terminación HTTPS y enrutamiento del tráfico público mediante los puertos 80 y 443. |
| Integración continua | Jenkins                          | Automatización de construcción, pruebas y empaquetado de imágenes.                  |
| Control de versiones | GitHub                           | Gestión del código fuente y notificaciones mediante Webhooks.                       |

## 3. Diagrama de casos de uso

El sistema contempla cuatro actores principales: Ciudadano, Funcionario/Supervisor, Administrador y Sistema.

Los casos de uso se encuentran agrupados por módulos funcionales: autenticación, gestión PQRS, archivos y administración.

```mermaid
flowchart LR
    C(["Ciudadano<br/>(rol: usuario)"])
    F(["Funcionario / Supervisor<br/>(rol: supervisor)"])
    A(["Administrador<br/>(rol: admin)"])
    S(["Sistema<br/>(Automatizado / Cron)"])

    A -.->|"Hereda permisos"| F
    F -.->|"Hereda permisos"| C

    subgraph SISTEMA["Sistema de Gestión PQRS"]
        direction TB

        subgraph MOD_AUTH["Módulo de Autenticación"]
            CU01(["CU-01: Registrarse"])
            CU02(["CU-02: Iniciar sesión"])
            CU03(["CU-03: Cerrar sesión"])
            CU17(["CU-17: Validar token JWT"])
        end

        subgraph MOD_PQRS["Módulo de Gestión PQRS"]
            TRACK(["Consulta pública por radicado"])
            CU04(["CU-04: Crear PQRS"])
            CU05(["CU-05: Consultar mis PQRS"])
            CU06(["CU-06: Ver detalle PQRS"])
            CU08(["CU-08: Responder PQRS (Ciudadano)"])
            CU09(["CU-09: Eliminar PQRS"])
            CU10(["CU-10: Ver todas las PQRS"])
            CU11(["CU-11: Responder PQRS (Admin/Func)"])
            CU12(["CU-12: Cambiar estado PQRS"])
        end

        subgraph MOD_FILES["Módulo de Archivos"]
            CU07(["CU-07: Descargar adjunto"])
            CU15(["CU-15: Subir archivos adicionales"])
            CU16(["CU-16: Eliminar adjunto"])
            CU18(["CU-18: Limpieza nocturna (@Cron)"])
        end

        subgraph MOD_ADMIN["Panel Administrativo"]
            CU13(["CU-13: Ver estadísticas"])
            CU14(["CU-14: Gestionar usuarios"])
        end
    end

    C --> CU01
    C --> CU02
    C --> CU03
    C --> TRACK
    C --> CU04
    C --> CU05
    C --> CU06
    C --> CU08
    C --> CU09
    C --> CU07
    C --> CU15
    C --> CU16

    F --> CU10
    F --> CU11
    F --> CU12
    F --> CU13

    A --> CU14

    S --> CU17
    S --> CU18

    CU04 -.->|"include"| CU15
    CU17 -.->|"extend"| CU04
    CU17 -.->|"extend"| CU05
    CU17 -.->|"extend"| CU06
    CU17 -.->|"extend"| CU15
    CU12 -.->|"extend"| CU11

    classDef actor fill:#dbeafe,stroke:#2563eb,color:#172554,stroke-width:2px
    classDef auto fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px
    classDef usecase fill:#f8fafc,stroke:#475569,color:#0f172a

    class C,F,A actor
    class S auto
    class CU01,CU02,CU03,CU17,TRACK,CU04,CU05,CU06,CU08,CU09,CU10,CU11,CU12,CU07,CU15,CU16,CU18,CU13,CU14 usecase
```

## 4. Diagrama de despliegue

La aplicación se encuentra desplegada en un servidor en la nube que utiliza Docker para ejecutar y comunicar los diferentes servicios.

La arquitectura contempla una red pública para los servicios de acceso externo y una red interna para la comunicación con la base de datos.

```mermaid
flowchart TB
    subgraph CLIENTE["Cliente y Control de Versiones"]
        BROWSER(["Navegador Web<br/>https://enlace-1755.tech"])
        DEV(["Desarrollador<br/>(git push)"])
        GH["GitHub<br/>(enlace-1755/pqrs-devops)"]
    end

    subgraph HOST["Servidor en la Nube (Docker Host)"]
        ENV["Credencial Jenkins: pqrs-env<br/>(Variables de producción)"]
        SOCK[("/var/run/docker.sock<br/>Socket Docker del Host")]

        subgraph NET_PUB["Red Pública Docker (red_publica)"]
            NGINX["Contenedor: nginx-proxy<br/>Reverse Proxy · Puertos 80 / 443"]
            JENKINS["Contenedor: Jenkins<br/>jenkins.enlace-1755.tech<br/>Docker CLI + Compose"]
            C_FRONT["Contenedor: pqrs_frontend<br/>Angular 21 · Puerto 4000"]
            C_BACK["Contenedor: pqrs_backend<br/>NestJS 11 · Node 22 · Puerto 3000<br/>JWT, RolesGuard, Multer, @Cron"]
        end

        subgraph NET_INT["Red Interna Docker (pqrs-devops_interna)"]
            C_DB[("Contenedor: pqrs_postgres<br/>PostgreSQL 16 · Puerto 5432")]
        end

        VOL_UP[("Volumen: uploads_data<br/>/app/uploads/pqrs")]
        VOL_DB[("Volumen: postgres_data<br/>/var/lib/postgresql/data")]
    end

    subgraph EXT["Servicios Externos"]
        SMTP["Servidor SMTP<br/>Notificaciones Email · TLS 587"]
    end

    BROWSER -->|"HTTPS (80/443)"| NGINX
    NGINX -->|"Sirve SPA (/)"| C_FRONT
    NGINX -->|"Proxy API (/api)"| C_BACK
    NGINX -->|"Subdominio CI"| JENKINS

    DEV -->|"git push"| GH
    GH -->|"Webhook POST"| NGINX
    JENKINS -.->|"Construye y despliega"| SOCK
    ENV -.->|"Inyección segura"| JENKINS

    C_BACK -->|"TCP / TypeORM (5432)"| C_DB
    C_BACK -->|"SMTP / TLS (587)"| SMTP

    C_BACK ---|"Montaje R/W"| VOL_UP
    C_DB ---|"Persistencia BD"| VOL_DB

    classDef service fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef database fill:#ede9fe,stroke:#7c3aed,color:#312e81
    classDef security fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef external fill:#fef3c7,stroke:#d97706,color:#78350f

    class NGINX,C_FRONT,C_BACK,BROWSER service
    class C_DB,VOL_UP,VOL_DB database
    class JENKINS,ENV,SOCK security
    class SMTP,GH,DEV external
```

### Componentes del despliegue

- **Nginx:** recibe las solicitudes externas y distribuye el tráfico hacia los servicios correspondientes.
- **Frontend:** presenta la interfaz de usuario desarrollada en Angular.
- **Backend:** procesa las solicitudes, ejecuta la lógica de negocio y se comunica con PostgreSQL.
- **PostgreSQL:** almacena la información de la aplicación.
- **Jenkins:** ejecuta el pipeline de integración y entrega continua.
- **Volúmenes Docker:** permiten conservar los datos de la base de datos y los archivos adjuntos.
- **SMTP:** permite el envío de notificaciones por correo electrónico.

## 5. Integración y entrega continua (CI/CD)

El proyecto implementa un pipeline automatizado con Jenkins, conectado a GitHub mediante Webhooks.

Cada actualización del código puede activar el proceso de construcción, validación y despliegue, de acuerdo con las condiciones establecidas en el pipeline.

### Flujo del pipeline

```mermaid
flowchart LR
    A(["GitHub Webhook<br/>(push a rama)"])
    B["1. Checkout SCM<br/>Descarga código y genera<br/>IMAGE_TAG (BUILD-COMMIT)"]
    C["2. Build<br/>Backend: npm ci + nest build<br/>Frontend: npm ci + ng build"]
    D{"3. Pruebas Automatizadas<br/>Backend: Jest (1 test)<br/>Frontend: Vitest (5 tests)"}
    E["4. Docker Build<br/>Inyecta pqrs-env y construye<br/>imágenes etiquetadas"]
    F{"5. Entrega Condicional<br/>¿Rama autorizada y<br/>FRONTEND_URL válido?"}
    G["Despliegue Compose<br/>up -d --no-build --wait<br/>+ nginx -s reload"]
    H{"6. Post-Verificación<br/>Healthchecks + Sockets TCP<br/>(Front → Back → Postgres)"}
    I(["Producción actualizada<br/>https://enlace-1755.tech"])

    X1(["Pipeline abortado<br/>Sin cambios en servidor"])
    X2(["Despliegue bloqueado"])
    X3(["Alerta de fallo"])

    A --> B --> C --> D

    D -->|"Falla"| X1
    D -->|"6/6 pasan"| E
    E --> F

    F -->|"No cumple"| X2
    F -->|"Autorizado"| G
    G --> H

    H -->|"Error"| X3
    H -->|"OK"| I

    classDef success fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:2px
    classDef error fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    classDef process fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef gate fill:#fef3c7,stroke:#d97706,color:#78350f

    class I success
    class X1,X2,X3 error
    class B,C,E,G process
    class D,F,H gate
```

### Etapas del pipeline

| Etapa                    | Descripción                                                                     |
| :----------------------- | :------------------------------------------------------------------------------ |
| 1. Checkout SCM          | Obtiene el código fuente desde GitHub y genera la etiqueta de imagen.           |
| 2. Build                 | Instala dependencias y compila el backend y frontend.                           |
| 3. Pruebas automatizadas | Ejecuta las pruebas unitarias con Jest y Vitest.                                |
| 4. Docker Build          | Construye las imágenes Docker utilizando las variables de entorno configuradas. |
| 5. Entrega               | Verifica las condiciones de autorización antes de ejecutar el despliegue.       |
| 6. Post-verificación     | Comprueba la disponibilidad de los servicios y sus conexiones.                  |

### Validaciones y controles

El pipeline incorpora controles para evitar despliegues cuando no se cumplen las condiciones establecidas:

- Validación de la construcción del backend y frontend.
- Ejecución de pruebas automatizadas.
- Control de ramas autorizadas.
- Validación de variables de entorno.
- Construcción de imágenes Docker etiquetadas.
- Verificación de disponibilidad de los servicios después del despliegue.

**Resultado esperado:** si las pruebas fallan, el pipeline se detiene y no continúa con el despliegue. Si las validaciones se completan correctamente y se cumplen las condiciones de entrega, se actualiza el entorno de producción.

## 6. Seguridad y persistencia

La arquitectura incorpora diferentes mecanismos para proteger la información y mantener la disponibilidad de los datos.

### Seguridad

- Autenticación mediante JWT.
- Control de acceso basado en roles.
- Variables de entorno gestionadas mediante credenciales de Jenkins.
- Comunicación HTTPS mediante Nginx.
- Separación de redes públicas e internas en Docker.
- Acceso de Jenkins al motor Docker mediante el socket del host.

### Persistencia

Se utilizan volúmenes Docker para conservar la información:

| Volumen         | Ruta                       | Finalidad                                    |
| :-------------- | :------------------------- | :------------------------------------------- |
| `postgres_data` | `/var/lib/postgresql/data` | Persistencia de la base de datos PostgreSQL. |
| `uploads_data`  | `/app/uploads/pqrs`        | Almacenamiento de archivos adjuntos.         |

## 7. Estructura del repositorio

El repositorio organiza el código fuente, la infraestructura, los archivos de configuración y la documentación técnica.

```text
pqrs-devops/
│
├── infra/
│   ├── jenkins/
│   │   └── Dockerfile
│   └── docker-compose.yml
│
├── pqrs-backend/
│   ├── src/
│   ├── migrations/
│   ├── package.json
│   └── Dockerfile
│
├── pqrs-frontend/
│   ├── src/
│   ├── package.json
│   └── Dockerfile
│
├── scripts/
│   └── generate-env.ps1
│
├── docs/
│   └── Documentación técnica y diagramas
│
├── Jenkinsfile
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example
├── .gitignore
└── README.md
```

### Descripción de directorios y archivos

| Elemento                   | Descripción                                                                     |
| :------------------------- | :------------------------------------------------------------------------------ |
| `infra/jenkins/`           | Contiene la configuración y construcción de la imagen personalizada de Jenkins. |
| `infra/docker-compose.yml` | Orquesta el servicio de Jenkins y su acceso a Docker.                           |
| `pqrs-backend/`            | Código fuente del backend desarrollado con NestJS.                              |
| `pqrs-frontend/`           | Código fuente del frontend desarrollado con Angular.                            |
| `scripts/`                 | Scripts auxiliares para la configuración del entorno.                           |
| `docs/`                    | Documentación técnica y diagramas del proyecto.                                 |
| `Jenkinsfile`              | Define las etapas del pipeline CI/CD.                                           |
| `docker-compose.yml`       | Configuración de los servicios del entorno de producción.                       |
| `docker-compose.dev.yml`   | Configuración para el entorno local de desarrollo.                              |
| `.env.example`             | Plantilla de variables de entorno necesarias para configurar la aplicación.     |

## 8. Acceso a la aplicación

La plataforma se encuentra disponible mediante el siguiente enlace:

\<p align="center">   \<a href="[https://enlace-1755.tech](https://enlace-1755.tech)">     \<strong>[https://enlace-1755.tech](https://enlace-1755.tech)\</strong>   \</a> \</p>

Repositorio: [enlace-1755/pqrs-devops](https://github.com/enlace-1755/pqrs-devops)

---

\<p align="center">
&#x20; \<strong>PQRS — Tecnología para mejorar la gestión y atención de la comunidad universitaria.\</strong>
\</p>
