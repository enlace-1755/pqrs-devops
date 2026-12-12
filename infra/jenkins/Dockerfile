FROM jenkins/jenkins:2.580.3-lts-jdk21

USER root

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        curl \
        ca-certificates \
        libasound2 \
        libatk-bridge2.0-0 \
        libatk1.0-0 \
        libatspi2.0-0 \
        libcairo2 \
        libcups2 \
        libdbus-1-3 \
        libdrm2 \
        libegl1 \
        libfontconfig1 \
        libfreetype6 \
        libgbm1 \
        libglib2.0-0 \
        libgtk-3-0 \
        libnspr4 \
        libnss3 \
        libpango-1.0-0 \
        fonts-liberation \
        libx11-6 \
        libx11-xcb1 \
        libxcb1 \
        libxcb-dri3-0 \
        libxcomposite1 \
        libxdamage1 \
        libxext6 \
        libxfixes3 \
        libxkbcommon0 \
        libxrandr2 \
        libxrender1 \
        libxshmfence1 \
        libxss1 \
        libxtst6 && \
    curl -fsSL https://get.docker.com | sh && \
    apt-get install -y docker-compose-plugin && \
    rm -rf /var/lib/apt/lists/*

ARG DOCKER_GID=988

RUN groupadd -g ${DOCKER_GID} docker-host && \
    usermod -aG docker-host jenkins

USER jenkins
