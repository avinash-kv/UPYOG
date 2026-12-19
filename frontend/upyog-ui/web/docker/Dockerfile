# ==========================================
# BUILD STAGE
# ==========================================
FROM node:22-alpine AS build

RUN apk add --no-cache git

ARG WORK_DIR=.

WORKDIR /app

ENV NODE_OPTIONS="--max-old-space-size=3584"
ENV GENERATE_SOURCEMAP="false"

# Copy project files
COPY ${WORK_DIR} .

# Generate environment configuration
RUN node web/envs.js

# Application directory
WORKDIR /app/web

# Enable and activate the exact Yarn version
RUN corepack enable \
    && corepack prepare yarn@4.19.0 --activate \
    && yarn --version

RUN yarn workspaces list

# Install dependencies and build
RUN yarn install --immutable \
    && yarn build
RUN yarn why @djb25/digit-ui-libraries \
    && yarn why @djb25/digit-ui-module-ekyc

# ==========================================
# PRODUCTION STAGE
# ==========================================
FROM nginx:mainline-alpine

ENV WORK_DIR=/var/web/digit-ui

RUN mkdir -p ${WORK_DIR}

COPY --from=build /app/web/build ${WORK_DIR}/
COPY --from=build /app/web/docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]