def githubCheck(String name, String description, Closure body) {
    publishChecks(
        name: "Jenkins / ${name}",
        title: name,
        summary: description,
        status: 'IN_PROGRESS',
        detailsURL: env.BUILD_URL
    )

    try {
        body()

        publishChecks(
            name: "Jenkins / ${name}",
            title: name,
            summary: "${description} - Completed successfully",
            status: 'COMPLETED',
            conclusion: 'SUCCESS',
            detailsURL: env.BUILD_URL
        )
    } catch (Exception err) {
        publishChecks(
            name: "Jenkins / ${name}",
            title: name,
            summary: "${description} - Failed",
            text: err.toString(),
            status: 'COMPLETED',
            conclusion: 'FAILURE',
            detailsURL: env.BUILD_URL
        )

        throw err
    }
}

pipeline {
    agent any

    options {
        disableConcurrentBuilds()
    }

    tools {
        nodejs 'NodeJS-22'
    }

    environment {
        COMPOSE_PROJECT_NAME = 'pqrs-devops'
        E2E_PROJECT = "pqrs-e2e-${env.JOB_BASE_NAME.hashCode().abs()}-${env.BUILD_NUMBER}"
        E2E_RUN_ID = "${env.JOB_BASE_NAME.hashCode().abs()}-${env.BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Backend') {
            steps {
                script {
                    githubCheck('Build Backend', 'Building backend') {
                        dir('pqrs-backend') {
                            sh 'node --version'
                            sh 'npm --version'
                            sh 'npm ci'
                            sh 'npm run build'
                        }
                    }
                }
            }
        }

        stage('Build Frontend') {
            steps {
                script {
                    githubCheck('Build Frontend', 'Building frontend') {
                        dir('pqrs-frontend') {
                            sh 'npm ci'
                            sh 'npm run build'
                        }
                    }
                }
            }
        }

        stage('Test Backend') {
            steps {
                script {
                    githubCheck('Test Backend', 'Running backend tests') {
                        dir('pqrs-backend') {
                            sh 'npm test -- --runInBand'
                        }
                    }
                }
            }
        }

        stage('Test Frontend') {
            steps {
                script {
                    githubCheck('Test Frontend', 'Running frontend tests') {
                        dir('pqrs-frontend') {
                            sh 'npm test -- --watch=false'
                        }
                    }
                }
            }
        }

        stage('E2E') {
            steps {
                script {
                    githubCheck('E2E', 'Running end-to-end tests') {
                        sh 'cp .env.e2e.example .env.e2e'

                        env.E2E_HOST_IP = sh(
                            script: "docker network inspect red_publica --format '{{(index .IPAM.Config 0).Gateway}}'",
                            returnStdout: true
                        ).trim()

                        env.E2E_BASE_URL = "http://${env.E2E_HOST_IP}:14000"
                        env.E2E_API_URL = "http://${env.E2E_HOST_IP}:13000/api"

                        sh 'sed -i "s/^BIND_IP=.*/BIND_IP=$E2E_HOST_IP/" .env.e2e'
                        sh 'sed -i "s|^FRONTEND_URL=.*|FRONTEND_URL=$E2E_BASE_URL|" .env.e2e'
                        sh 'sed -i "s/^FRONTEND_ALLOWED_HOSTS=.*/FRONTEND_ALLOWED_HOSTS=$E2E_HOST_IP,localhost,127.0.0.1/" .env.e2e'

                        sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e up -d --build'

                        sh 'bash scripts/wait-for-e2e.sh'

                        dir('pqrs-backend') {
                            sh 'npm run test:e2e'
                        }

                        dir('pqrs-frontend') {
                            sh 'npx playwright install chromium'
                            sh 'npm run e2e'
                        }
                    }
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
                expression {
                    env.BRANCH_NAME == 'main' ||
                    (!env.BRANCH_NAME && env.GIT_BRANCH in ['main', 'origin/main', 'refs/remotes/origin/main'])
                }
            }
            steps {
                script {
                    githubCheck('Docker Deployment', 'Deploying application containers') {
                        echo "Entrega de backend y frontend, version ${env.IMAGE_TAG}"

                        withCredentials([file(credentialsId: 'pqrs-env', variable: 'ENV_FILE')]) {
                            // Confirmar que la credencial corresponde a producción.
                            sh 'grep -Eq "^FRONTEND_URL=https://enlace-1755.tech" "$ENV_FILE"'

                            // Iniciar servicios y esperar a que sus healthchecks estén sanos.
                            sh 'docker compose --env-file "$ENV_FILE" up -d --no-build --wait --wait-timeout 180'
                            sh 'docker compose --env-file "$ENV_FILE" ps'
                            sh 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Networks}}"'

                            // Verificar comunicación Backend - PostgreSQL.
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

                            // Verificar comunicación Frontend - Backend.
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
                        }
                    }

                    githubCheck('Container PostgreSQL', 'Checking PostgreSQL container health') {
                        sh '''
                        status=$(docker inspect --format '{{.State.Status}}' pqrs_postgres)
                        health=$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}missing{{end}}' pqrs_postgres)
                        echo "pqrs_postgres: state=$status health=$health"
                        [ "$status" = "running" ] && [ "$health" = "healthy" ]
                        '''
                    }

                    githubCheck('Container Backend', 'Checking backend container health') {
                        sh '''
                        status=$(docker inspect --format '{{.State.Status}}' pqrs_backend)
                        health=$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}missing{{end}}' pqrs_backend)
                        echo "pqrs_backend: state=$status health=$health"
                        [ "$status" = "running" ] && [ "$health" = "healthy" ]
                        '''
                    }

                    githubCheck('Container Frontend', 'Checking frontend container health') {
                        sh '''
                        status=$(docker inspect --format '{{.State.Status}}' pqrs_frontend)
                        health=$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}missing{{end}}' pqrs_frontend)
                        echo "pqrs_frontend: state=$status health=$health"
                        [ "$status" = "running" ] && [ "$health" = "healthy" ]
                        '''
                    }
                }
            }
        }
    }

    post {
        always {
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e ps -a || true'
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e logs --no-color || true'
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e down -v --remove-orphans || true'
            sh 'rm -f .env.e2e || true'
        }
    }
}
