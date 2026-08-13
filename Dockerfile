# syntax=docker/dockerfile:1
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /usr/src/app

# Optimize layer caching
COPY package*.json ./

# Secure corporate CA injection using BuildKit secrets (avoids exposing CA in image layers or MITM attacks)
RUN --mount=type=secret,id=corp_ca.crt,dst=/tmp/corp_ca.crt \
    if [ -s /tmp/corp_ca.crt ]; then cp /tmp/corp_ca.crt /usr/local/share/ca-certificates/ && update-ca-certificates; fi

# Deterministic and clean installation
RUN npm ci

# Stage 2: Production (Clean image)
FROM node:20-alpine
WORKDIR /usr/src/app

# Security: switch to unprivileged user provided by the node image
USER node

# Copy pre-installed modules and application code with correct ownership
COPY --chown=node:node --from=builder /usr/src/app/node_modules ./node_modules
COPY --chown=node:node server.js ./

EXPOSE 3000

# Security/DevOps: direct node execution to handle orchestrator signals gracefully
CMD ["node", "server.js"]
