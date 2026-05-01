// =============================================================================
// TaskFlow API — Declarative Jenkins Pipeline
// =============================================================================
// Stages: Checkout → Install → Lint → Test → Docker Build → Trivy Scan → Deploy
// =============================================================================

pipeline {
    agent any

    environment {
        APP_NAME        = 'taskflow-api'
        DOCKER_IMAGE    = "taskflow-api"
        DOCKER_TAG      = "${env.BUILD_NUMBER ?: 'latest'}"
        CONTAINER_NAME  = "taskflow-api-prod"
        DEPLOY_PORT     = '3000'
        NODE_ENV        = 'production'
    }

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    tools {
        nodejs 'NodeJS-20'   // Configured in Jenkins Global Tool Configuration
    }

    stages {

        // ─────────────────────────────────────────────────────────────────────
        // Stage 1: Checkout
        // ─────────────────────────────────────────────────────────────────────
        stage('Checkout') {
            steps {
                echo '📥 Checking out source code...'
                checkout scm
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 2: Install Dependencies
        // ─────────────────────────────────────────────────────────────────────
        stage('Install Dependencies') {
            steps {
                echo '📦 Installing Node.js dependencies...'
                sh 'node --version'
                sh 'npm --version'
                sh 'npm ci'
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 3: Lint
        // ─────────────────────────────────────────────────────────────────────
        stage('Lint') {
            steps {
                echo '🔍 Running ESLint...'
                sh 'npm run lint'
            }
            post {
                failure {
                    echo '❌ Linting failed! Fix code style issues before proceeding.'
                }
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 4: Test
        // ─────────────────────────────────────────────────────────────────────
        stage('Test') {
            steps {
                echo '🧪 Running Jest test suite...'
                sh 'npm test'
            }
            post {
                always {
                    echo '📊 Test stage completed.'
                }
                failure {
                    echo '❌ Tests failed! Check the test output above.'
                }
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 5: Docker Build
        // ─────────────────────────────────────────────────────────────────────
        stage('Docker Build') {
            steps {
                echo "🐳 Building Docker image: ${DOCKER_IMAGE}:${DOCKER_TAG}"
                sh """
                    docker build \
                        --tag ${DOCKER_IMAGE}:${DOCKER_TAG} \
                        --tag ${DOCKER_IMAGE}:latest \
                        --build-arg NODE_ENV=production \
                        .
                """
                echo "✅ Docker image built successfully!"
                sh "docker images | grep ${DOCKER_IMAGE}"
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 6: Trivy Security Scan
        // ─────────────────────────────────────────────────────────────────────
        stage('Trivy Scan') {
            steps {
                echo "🔒 Running Trivy vulnerability scan on ${DOCKER_IMAGE}:${DOCKER_TAG}..."
                sh """
                    trivy image \
                        --severity HIGH,CRITICAL \
                        --exit-code 0 \
                        --format table \
                        ${DOCKER_IMAGE}:${DOCKER_TAG}
                """

                // Generate JSON report for archiving
                sh """
                    trivy image \
                        --severity HIGH,CRITICAL \
                        --format json \
                        --output trivy-report.json \
                        ${DOCKER_IMAGE}:${DOCKER_TAG}
                """
                echo '✅ Trivy scan complete — review the report above.'
            }
            post {
                always {
                    archiveArtifacts artifacts: 'trivy-report.json', allowEmptyArchive: true
                }
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // Stage 7: Deploy
        // ─────────────────────────────────────────────────────────────────────
        stage('Deploy') {
            steps {
                echo "🚀 Deploying ${DOCKER_IMAGE}:${DOCKER_TAG} to local Docker..."

                // Stop & remove any existing container
                sh """
                    docker stop ${CONTAINER_NAME} 2>/dev/null || true
                    docker rm ${CONTAINER_NAME} 2>/dev/null || true
                """

                // Run the new container
                sh """
                    docker run -d \
                        --name ${CONTAINER_NAME} \
                        --restart unless-stopped \
                        -p ${DEPLOY_PORT}:3000 \
                        -e NODE_ENV=${NODE_ENV} \
                        ${DOCKER_IMAGE}:${DOCKER_TAG}
                """

                // Wait for container to be healthy
                echo '⏳ Waiting for container health check...'
                sh '''
                    for i in $(seq 1 12); do
                        STATUS=$(docker inspect --format='{{.State.Health.Status}}' ${CONTAINER_NAME} 2>/dev/null || echo "starting")
                        if [ "$STATUS" = "healthy" ]; then
                            echo "✅ Container is healthy!"
                            exit 0
                        fi
                        echo "   Attempt $i/12 — status: $STATUS"
                        sleep 5
                    done
                    echo "⚠️  Health check did not pass within 60s — checking logs..."
                    docker logs ${CONTAINER_NAME}
                    exit 1
                '''
            }
        }
    }

    // =========================================================================
    // Post-Pipeline Actions
    // =========================================================================
    post {
        success {
            echo """
            ╔══════════════════════════════════════════════════════════════╗
            ║  ✅  PIPELINE SUCCEEDED                                     ║
            ║  Image : ${DOCKER_IMAGE}:${DOCKER_TAG}                      ║
            ║  App   : http://localhost:${DEPLOY_PORT}                     ║
            ╚══════════════════════════════════════════════════════════════╝
            """
        }
        failure {
            echo """
            ╔══════════════════════════════════════════════════════════════╗
            ║  ❌  PIPELINE FAILED                                        ║
            ║  Check the stage logs above for details.                    ║
            ╚══════════════════════════════════════════════════════════════╝
            """
        }
        always {
            // Cleanup workspace
            cleanWs()
        }
    }
}
