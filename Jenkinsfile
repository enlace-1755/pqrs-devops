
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
                sh 'docker compose ls'
                sh 'docker ps --format "table {{.Names}}\t{{.Ports}}\t{{.Networks}}"'
                withCredentials([file(credentialsId: 'pqrs-env', variable: 'ENV_FILE')]) {
                    // Frena el despliegue si la credencial no es la de producción
                    sh 'grep -Eq "^FRONTEND_URL=https://enlace-1755.tech" "$ENV_FILE"'
                    sh 'docker compose --env-file "$ENV_FILE" up -d --no-build --wait --wait-timeout 180'
                    sh 'docker exec nginx-proxy nginx -s reload'
                    sh 'docker compose --env-file "$ENV_FILE" ps'
                }
            }
        }
    }
}
