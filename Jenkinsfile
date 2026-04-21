node {
    stage('Checkout') {
        checkout scm
    }

    stage('Install Dependencies') {
        sh 'npm install'
    }

    stage('Lint') {
        sh 'npm run lint'
    }

    stage('Build') {
        sh 'npm run build'
    }

    stage('Test') {
        sh 'npm run test'
    }

    stage('Docker Build') {
        sh 'docker build -t jnpk-app:${env.BUILD_NUMBER} .'
    }

    stage('Docker Push') {
        withCredentials([string(credentialsId: 'docker-hub-password', variable: 'DOCKER_PASSWORD')]) {
            sh 'docker login -u ${DOCKER_USERNAME} -p ${DOCKER_PASSWORD}'
            sh 'docker tag jnpk-app:${env.BUILD_NUMBER} ${DOCKER_REGISTRY}/jnpk-app:latest'
            sh 'docker push ${DOCKER_REGISTRY}/jnpk-app:latest'
        }
    }

    stage('Deploy') {
        sh 'kubectl apply -f k8s/'
    }
}
