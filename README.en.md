[English](README.en.md) | [Русский](README.md)

![Test](https://img.shields.io/github/actions/workflow/status/bensonapp/secure-node-api/devsecops.yml?label=tests)
![SCA](https://img.shields.io/github/actions/workflow/status/bensonapp/secure-node-api/devsecops.yml?label=trivy-scan)
![Node](https://img.shields.io/badge/node-20%20LTS-brightgreen.svg)
![Docker](https://img.shields.io/badge/docker-multi--stage-blue.svg)

# Hardened Node.js Microservice Template & DevSecOps Pipeline

A secure boilerplate for deploying Node.js applications in enterprise environments. This repository demonstrates a complete DevSecOps pipeline and a hardened container architecture devoid of common vulnerabilities.

## Core Security Practices (AppSec & DevSecOps)

### 1. Application Code Security (server.js)
- **Helmet:** Automatically sets defensive HTTP headers (HSTS, CSP, X-Frame-Options).
- **Zod:** Strict payload typing and validation on endpoints, eliminating NoSQL Injection and inconsistent state.
- **Pino:** Structured JSON logging, resilient to log injection and optimal for ELK/Datadog ingestion.
- **No Vulnerable Dependencies:** Removed `lodash` and the Prototype Pollution vectors present in the legacy code.

### 2. Hardened Docker Image
- **Multi-stage Build:** Ensures build tools, npm caches, and raw source files are completely omitted from the final production layer.
- **Rootless Containers:** Utilizes the `USER node` directive to prevent Container Breakout in the event of an RCE.
- **Secure Dependency Installation:** Uses `npm ci` instead of `npm install` for deterministic builds verified against `package-lock.json` hashes.

### 3. Corporate SSL Integration (BuildKit Secrets)
Relying on the `npm config set strict-ssl false` anti-pattern when working behind corporate DPI proxies is unacceptable as it enables Man-in-the-Middle attacks. This template implements a secure Root CA injection strategy using Docker BuildKit:
```dockerfile
RUN --mount=type=secret,id=corp_ca.crt,dst=/tmp/corp_ca.crt \
    if [ -s /tmp/corp_ca.crt ]; then cp /tmp/corp_ca.crt /usr/local/share/ca-certificates/ && update-ca-certificates; fi
```
The certificate remains in memory during the build phase, is never cached, and does not leak into the final image layers.

### 4. CI/CD DevSecOps Pipeline (GitHub Actions)
The `.github/workflows/devsecops.yml` pipeline implements the following mandatory Quality Gates:
1. **Unit & Integration Tests:** Validates application behavior using `vitest` and `supertest`.
2. **SCA (Software Composition Analysis):** Detects vulnerable NPM packages via `npm audit`.
3. **Container Image Scan:** Scans the final Docker image using **Trivy**, configured to break the build if HIGH/CRITICAL OS or library vulnerabilities are found.
4. **Push to GHCR:** Automatically publishes the verified image to the GitHub Container Registry.

## Legacy Architecture Comparison

The original vulnerable application state (utilizing `node:14`, `lodash`, and `root` execution) has been preserved in the `/legacy` folder. Comparing the metrics before and after implementing DevSecOps practices:

### Size Optimization
Migrating to Alpine and Multi-stage builds reduced the footprint by over 6.5x:

![Image Size Comparison](assets/image-size-comparison.png)

### Attack Surface Reduction
Trivy SCA scan comparison between `/legacy/Dockerfile.bad` and the current Production image:

* **Legacy (Hundreds of critical OS and library vulnerabilities):**

![Vulnerable Image](assets/trivy-scan-bad.png)

* **Hardened Boilerplate (Zero vulnerabilities):**

![Secure Image](assets/trivy-scan-secure.png)
