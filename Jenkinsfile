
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
        E2E_NETWORK = "pqrs_e2e_public_${env.JOB_BASE_NAME.hashCode().abs()}-${env.BUILD_NUMBER}"
        E2E_BASE_URL = 'http://proxy'
        E2E_API_URL = 'http://proxy/api'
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

        stage('E2E') {
            steps {
                sh 'cp .env.e2e.example .env.e2e'
                sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e up -d --build'
                sh 'docker network connect "$E2E_NETWORK" jenkins'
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

    post {
        always {
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e ps -a || true'
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e logs --no-color || true'
            sh 'docker network disconnect "$E2E_NETWORK" jenkins || true'
            sh 'docker compose -p "$E2E_PROJECT" -f docker-compose.yml -f docker-compose.e2e.yml --env-file .env.e2e down -v --remove-orphans || true'
            sh 'rm -f .env.e2e || true'
        }
    }
}
