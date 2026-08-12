[English](README.en.md) | [Русский](README.md)

# Payment Processing Service: Secure Container Architecture

A microservice for payment processing designed with strict container security requirements in mind (aligning with Security Best Practices and the Principle of Least Privilege). This architecture addresses foundational technical requirements of industry standards (e.g., **PCI-DSS Requirement 2.2** - industry configuration standards) at the container level. This repository demonstrates a reference approach to writing Dockerfiles and minimizing the container Attack Surface.

## Container Architecture

The project features a hardened `Dockerfile.secure` that resolves key security issues found in standard images:

1. **Multi-stage Build**
   * **Problem:** Leaving build tools (compilers, Python, npm caches) in the production image allows attackers to escalate privileges and develop attacks (Post-Exploitation).
   * **Solution:** The process is split into a `builder` stage (installation and compilation) and a `production` stage (clean runtime). The final image lacks unnecessary utilities, reducing the image size by ~95%.

2. **Minimalist Base Image (Alpine)**
   * **Problem:** Heavy base images (e.g., `node:14` or `node:20` based on Debian) pull in hundreds of system libraries with known CVEs.
   * **Solution:** Migrated to `node:20-alpine` (size ~50 MB). Complete elimination of unused OS packages.

3. **Non-Root Execution (Principle of Least Privilege)**
   * **Problem:** By default, Docker runs processes as the `root` superuser, making it easier to break out of the container (Container Breakout) in the event of an RCE.
   * **Solution:** The `USER node` directive forcefully restricts the process privileges.

4. **Graceful Shutdown**
   * **Problem:** Launching via `npm start` blocks the propagation of system termination signals.
   * **Solution:** Direct execution via `CMD ["node", "server.js"]` ensures proper lifecycle management with orchestrators (Kubernetes/Docker Swarm).

## Vulnerability Validation (SCA)

Regular image scanning is performed using **Trivy**. During the Security Refactoring phase, the following metrics were captured (reports are saved in the directory):

* **Baseline (Vulnerable state - node:14 on Debian):**
  * Hundreds of vulnerabilities of varying severity were detected.
  * Trivy report size: `11.1 MB`
* **Hardened (Current state - node:20-alpine, Multi-stage):**
  * Critical OS-level vulnerabilities have been mitigated.
  * Trivy report size: `640 KB` (basic scanner metadata).
  * Radical reduction in image storage costs (AWS ECR / GCP Artifact Registry) and faster deployment times.

## Troubleshooting: Development in a Secure Corporate Environment

When building the image locally in a corporate network with DPI (Deep Packet Inspection) systems intercepting SSL traffic, you may encounter the `UNABLE_TO_VERIFY_LEAF_SIGNATURE` error.

**CI/CD Architectural Solution:**
In a target CI/CD environment, this is resolved by injecting the corporate Root CA certificate during the build phase. Example code (commented out in `Dockerfile.secure`):
```dockerfile
COPY corporate-ca.crt /usr/local/share/ca-certificates/
RUN update-ca-certificates
```

**Local Workaround:**
If you do not have access to the corporate certificate for local builds, it is acceptable to **temporarily** disable SSL verification just for the dependency installation step:
```bash
RUN npm config set strict-ssl false && npm install --omit=dev
```
*Note: Using `strict-ssl false` in Production is strictly prohibited as it opens a vector for MitM attacks.*
