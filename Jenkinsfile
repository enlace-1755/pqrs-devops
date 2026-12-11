
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }
    options {
        disableConcurrentBuilds()
    }

    environment {
        COMPOSE_PROJECT_NAME = 'pqrs-devops'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Backend') {
            steps {
                dir('pqrs-backend') {
                    sh 'node --version'
                    sh 'npm --version'
                    sh 'npm ci'
                    sh 'npm run build'
                }
            }
        }

        stage('Build Frontend') {
            steps {
                dir('pqrs-frontend') {
                    sh 'npm ci'
                    sh 'npm run build'
                }
            }
        }

        stage('Test Backend') {
            steps {
                dir('pqrs-backend') {
                    sh 'npm test -- --runInBand'
                }
            }
        }

        stage('Test Frontend') {
            steps {
                dir('pqrs-frontend') {
                    sh 'npm test -- --watch=false'
                }
            }
        }
        
        stage('Docker Build') {
            steps {
                script {
                    env.IMAGE_TAG = "${env.BUILD_NUMBER}-${sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()}"
                }
                withCredentials([file(credentialsId: 'pqrs-env', variable: 'ENV_FILE')]) {
                    sh 'docker compose --env-file "$ENV_FILE" build'
                }
                sh 'docker images "pqrs-*"'
            }
        }

        stage('Entrega') {
    when {
        expression { (env.BRANCH_NAME ?: env.GIT_BRANCH ?: '') ==~ /(origin\/)?(develop|feature\/despliegue)/ }
    }
    steps {
        echo "Entrega de backend y frontend, version ${env.IMAGE_TAG}"

        withCredentials([file(credentialsId: 'pqrs-env', variable: 'ENV_FILE')]) {
            // Verificar que la credencial corresponde a producción
            sh 'grep -Eq "^FRONTEND_URL=https://enlace-1755.tech" "$ENV_FILE"'

            // Desplegar servicios
            sh 'docker compose --env-file "$ENV_FILE" up -d --no-build --wait --wait-timeout 180'

            // Recargar Nginx
            sh 'docker exec nginx-proxy nginx -s reload'

            // Mostrar estado de los servicios
            sh 'docker compose --env-file "$ENV_FILE" ps'
            sh 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Networks}}"'

            // Verificar comunicación Backend - PostgreSQL
            sh '''
            docker exec pqrs_backend node -e '
            const net = require("net");
            const s = net.connect({host:"pqrs_postgres",port:5432,timeout:5000}, () => {
                console.log("OK: Backend conectado con PostgreSQL");
                s.end();
            });
            s.on("error", e => {
                console.error("ERROR Backend-PostgreSQL:", e.message);
                process.exit(1);
            });
            s.on("timeout", () => {
                console.error("ERROR: Tiempo agotado Backend-PostgreSQL");
                s.destroy();
                process.exit(1);
            });
            '
            '''

            // Verificar comunicación Frontend - Backend
            sh '''
            docker exec pqrs_frontend node -e '
            const net = require("net");
            const s = net.connect({host:"pqrs_backend",port:3000,timeout:5000}, () => {
                console.log("OK: Frontend conectado con Backend");
                s.end();
            });
            s.on("error", e => {
                console.error("ERROR Frontend-Backend:", e.message);
                process.exit(1);
            });
            s.on("timeout", () => {
                console.error("ERROR: Tiempo agotado Frontend-Backend");
                s.destroy();
                process.exit(1);
            });
            '
            '''

            // Revisar registros de ejecución
            echo "===== REGISTROS BACKEND ====="
            sh 'docker logs --tail 30 pqrs_backend'

            echo "===== REGISTROS FRONTEND ====="
            sh 'docker logs --tail 30 pqrs_frontend'

            echo "===== REGISTROS POSTGRESQL ====="
            sh 'docker logs --tail 30 pqrs_postgres'
        }
    }
}
    }
}
