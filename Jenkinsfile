pipeline {
    agent any
    
    environment {
        APP_NAME = 'my-demo-app'
        DOCKER_IMAGE = "${APP_NAME}:${BUILD_NUMBER}"
        DOCKER_IMAGE_LATEST = "${APP_NAME}:latest"
        CONTAINER_NAME = "${APP_NAME}-container"
        PORT = '3001' // External port (avoid conflicts with existing services)
    }
    
    stages {
        stage('Checkout') {
            steps {
                echo "Checking out code from GitHub..."
                checkout scm
            }
        }
        
        stage('Build Docker Image') {
            steps {
                script {
                    echo "Building Docker image: ${DOCKER_IMAGE}"
                    sh """
                        docker build -t ${DOCKER_IMAGE} .
                        docker tag ${DOCKER_IMAGE} ${DOCKER_IMAGE_LATEST}
                    """
                }
            }
        }
        
        stage('Stop Old Container') {
            steps {
                script {
                    echo "Stopping and removing old container..."
                    sh """
                        docker stop ${CONTAINER_NAME} || true
                        docker rm ${CONTAINER_NAME} || true
                    """
                }
            }
        }
        
        stage('Deploy New Container') {
            steps {
                script {
                    echo "Deploying new container..."
                    sh """
                        docker run -d \
                            --name ${CONTAINER_NAME} \
                            --restart unless-stopped \
                            --network vps-stack_vps-network \
                            -p ${PORT}:3000 \
                            ${DOCKER_IMAGE_LATEST}
                    """
                }
            }
        }
        
        stage('Health Check') {
            steps {
                script {
                    echo "Performing health check..."
                    sh """
                        sleep 10
                        curl -f http://localhost:${PORT}/health || exit 1
                    """
                }
            }
        }
        
        stage('Cleanup Old Images') {
            steps {
                script {
                    echo "Cleaning up old images..."
                    sh """
                        docker images ${APP_NAME} --format '{{.Tag}}' | grep -v 'latest' | tail -n +4 | xargs -r -I {} docker rmi ${APP_NAME}:{} || true
                    """
                }
            }
        }
    }
    
    post {
        success {
            echo "✅ Deployment successful! Application is running on port ${PORT}"
            echo "Access URL: http://srv1147623.hstgr.cloud:${PORT}/"
        }
        failure {
            echo "❌ Deployment failed! Rolling back..."
            script {
                sh """
                    docker stop ${CONTAINER_NAME} || true
                    docker rm ${CONTAINER_NAME} || true
                """
            }
        }
        always {
            echo "Pipeline execution completed."
        }
    }
}
