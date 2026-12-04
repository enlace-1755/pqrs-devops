pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Backend') {
            steps {
                dir('pqrs-backend') {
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
    }
}
