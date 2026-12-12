pipeline {
    agent any

    options {
        disableConcurrentBuilds()
    }

    tools {
        nodejs 'NodeJS-22'
    }

    environment {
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
                gitStatusWrapper(
                    credentialsId: 'github-token',
                    gitHubContext: 'Jenkins / Build Backend',
                    description: 'Building backend'
                ) {
                    dir('pqrs-backend') {
                        sh 'node --version'
                        sh 'npm --version'
                        sh 'npm ci'
                        sh 'npm run build'
                    }
                }
            }
        }

        stage('Build Frontend') {
            steps {
                gitStatusWrapper(
                    credentialsId: 'github-token',
                    gitHubContext: 'Jenkins / Build Frontend',
                    description: 'Building frontend'
                ) {
                    dir('pqrs-frontend') {
                        sh 'npm ci'
                        sh 'npm run build'
                    }
                }
            }
        }

        stage('Test Backend') {
            steps {
                gitStatusWrapper(
                    credentialsId: 'github-token',
                    gitHubContext: 'Jenkins / Test Backend',
                    description: 'Running backend tests'
                ) {
                    dir('pqrs-backend') {
                        sh 'npm test -- --runInBand'
                    }
                }
            }
        }

        stage('Test Frontend') {
            steps {
                gitStatusWrapper(
                    credentialsId: 'github-token',
                    gitHubContext: 'Jenkins / Test Frontend',
                    description: 'Running frontend tests'
                ) {
                    dir('pqrs-frontend') {
                        sh 'npm test -- --watch=false'
                    }
                }
            }
        }

        stage('E2E') {
            steps {
                gitStatusWrapper(
                    credentialsId: 'github-token',
                    gitHubContext: 'Jenkins / E2E',
                    description: 'Running end-to-end tests'
                ) {
                    sh 'cp .env.e2e.example .env.e2e'

                    script {
                        env.E2E_HOST_IP = sh(
                            script: "docker network inspect red_publica --format '{{(index .IPAM.Config 0).Gateway}}'",
                            returnStdout: true
                        ).trim()

                        env.E2E_BASE_URL = "http://${env.E2E_HOST_IP}:14000"
                        env.E2E_API_URL = "http://${env.E2E_HOST_IP}:13000/api"
                    }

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

    post {
        always {
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e ps -a || true'
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e logs --no-color || true'
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e down -v --remove-orphans || true'
            sh 'rm -f .env.e2e || true'
        }
    }
}
