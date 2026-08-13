[English](README.en.md) | [Русский](README.md)

![Test](https://img.shields.io/github/actions/workflow/status/bensonapp/secure-node-api/devsecops.yml?label=tests)
![SCA](https://img.shields.io/github/actions/workflow/status/bensonapp/secure-node-api/devsecops.yml?label=trivy-scan)
![Node](https://img.shields.io/badge/node-20%20LTS-brightgreen.svg)
![Docker](https://img.shields.io/badge/docker-multi--stage-blue.svg)

# Hardened Node.js Microservice Template & DevSecOps Pipeline

Безопасный шаблон (boilerplate) для развертывания Node.js приложений в корпоративных средах (Enterprise environments). Репозиторий демонстрирует полноценный DevSecOps пайплайн и защищенную архитектуру контейнера, избавленную от типовых уязвимостей.

## Ключевые практики безопасности (AppSec & DevSecOps)

### 1. Безопасность кода приложения (server.js)
- **Helmet:** Автоматическая установка защитных HTTP-заголовков (HSTS, CSP, X-Frame-Options).
- **Zod:** Строгая типизация и валидация входящих payload на эндпоинтах, исключающая NoSQL Injection и неконсистентные данные.
- **Pino:** Структурированное JSON-логирование, устойчивое к инъекциям логов и оптимальное для сбора через ELK/Datadog.
- **Без уязвимых зависимостей:** Убран `lodash` и векторы Prototype Pollution, присутствовавшие в legacy-коде.

### 2. Защищенная сборка Docker-образа
- **Multi-stage Build:** Исключает попадание утилит сборки, кэшей npm и исходников в финальный образ.
- **Rootless Контейнеры:** Использование директивы `USER node` предотвращает атаки типа Container Breakout в случае RCE.
- **Безопасная установка зависимостей:** Использование `npm ci` вместо `npm install` гарантирует воспроизводимость (deterministic builds) по хэшам из `package-lock.json`.

### 3. Интеграция корпоративного SSL (BuildKit Secrets)
Использование антипаттерна `npm config set strict-ssl false` при работе через корпоративные DPI-прокси недопустимо, так как это открывает вектор атаки Man-in-the-Middle. В шаблоне реализован безопасный проброс корневого сертификата через Docker BuildKit:
```dockerfile
RUN --mount=type=secret,id=corp_ca.crt,dst=/tmp/corp_ca.crt \
    if [ -s /tmp/corp_ca.crt ]; then cp /tmp/corp_ca.crt /usr/local/share/ca-certificates/ && update-ca-certificates; fi
```
Секрет остается в оперативной памяти этапа сборки, не кэшируется и не попадает в слои финального образа.

### 4. CI/CD DevSecOps Пайплайн (GitHub Actions)
Настроенный пайплайн `.github/workflows/devsecops.yml` включает следующие автоматические проверки (Quality Gates):
1. **Unit & Integration Tests:** Проверка корректности работы приложения через `vitest` и `supertest`.
2. **SCA (Software Composition Analysis):** Поиск уязвимых зависимостей через `npm audit`.
3. **Container Image Scan:** Сканирование готового Docker-образа с помощью **Trivy** с автоматической остановкой сборки при нахождении HIGH/CRITICAL уязвимостей ОС или библиотек.
4. **Push to GHCR:** Автоматическая публикация проверенного образа в GitHub Container Registry.

## Сравнение с Legacy-архитектурой

В папке `/legacy` сохранены исходные файлы первой версии приложения (которое использовало уязвимый `node:14`, `lodash` и запускалось от `root`). Сравнение метрик до и после применения DevSecOps-практик:

### Оптимизация размера
За счет перехода на Alpine и Multi-stage удалось снизить размер образа более чем в 6.5 раз:

![Сравнение размера образов](assets/image-size-comparison.png)

### Сокращение поверхности атаки (Attack Surface)
Сравнение отчетов Trivy между `/legacy/Dockerfile.bad` и текущим Production-образом:

* **Legacy (Сотни критических уязвимостей ОС и библиотек):**

![Уязвимый образ](assets/trivy-scan-bad.png)

* **Hardened Boilerplate (Отсутствие уязвимостей):**

![Защищенный образ](assets/trivy-scan-secure.png)
