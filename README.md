# LifeSync

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
  - [With Docker](#with-docker)
  - [Locally](#locally)
- [Quick Start with LifeSync StartupScripts](#quick-start-with-lifesync-startupscripts)

## Project Overview

LifeSync aims to provide a unified platform for managing personal tasks on a daily basis. The application is divided into three main projects:

1. **LifeSync.API**: The backend API developed using .NET, responsible for handling business logic and data management.
2. **LifeSync.Client**: The frontend application built with React and TypeScript, offering an intuitive user interface for interacting with the API.
3. **LifeSync.Tests.Unit**: Unit tests written in .NET xUnit to ensure code reliability and maintainability.

## Features

- **Personal Finance Management**: Track income and expenses.
- **User Profile**: Track and manage personal balance and other info.
- **User Authentication**: Secure login and user management.

## Technologies Used

### Backend
- .NET 10
- ASP.NET Core
- Entity Framework Core

### Frontend
- React
- TypeScript

### Testing
- xUnit

### Database
- PostgreSQL 17

## Setup and Installation

Follow these steps to set up your development environment for LifeSync.

### 1. Prepare PostgreSQL 17

Create an empty development database named `LifeSync` owned by your development role. The API applies migrations on startup. The PostgreSQL baseline does not copy SQL Server records. Transfer account data with a JSON export and import into a matching-currency account.

### 2. Configure Local Secrets for ASP.NET Core

In `src/backend/src/LifeSync.API`, set the following keys with `dotnet user-secrets set "<key>" "<value>"`. Run the API in the Development environment.

- Set `DB_HOST=localhost`, `DB_PORT=5432` and `DB_NAME=LifeSync`.
- Set `DB_USER` and `DB_PASSWD` to your PostgreSQL role and password.
- Set `JWT_SECRET_KEY` to a random signing key, `JWT_ISSUER` and `JWT_AUDIENCE` to your application identifiers, and `JWT_EXPIRY_MINUTES` to a positive integer.

To apply migrations manually, run `dotnet ef database update` from the same directory with `ASPNETCORE_ENVIRONMENT=Development`.

---

## Running the Application

### Upgrading an existing Production deployment

Production no longer retrieves credentials from AWS Secrets Manager. Before upgrading, set only the nonsecret connection and token settings in the environment (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `JWT_ISSUER`, `JWT_AUDIENCE` and `JWT_EXPIRY_MINUTES`). Set `SECRETS_PATH` to a protected directory mounted read-only into the API. Supply the existing database password and signing key as individual text files named `DB_PASSWD` and `JWT_SECRET_KEY`. The signing key must be at least 32 UTF-8 bytes. Keep the files stable during startup. Restart the API after changing them. Changing the signing key invalidates existing access tokens.

Production requires HTTPS termination at a trusted reverse proxy. Serve the web application and API on the same origin.

### External PostgreSQL in Production

Use a dedicated PostgreSQL 17 database and a non-admin login that owns it. The API applies migrations on startup. Back up existing data first. Use a server DNS name matching its TLS certificate and allow connections from the API only.

Skip the bundled setup command. Outside the repository, prepare a protected directory containing the two credential files described above and the server's trusted CA certificate in `ca.crt`. Grant the container's API user (UID 1654) read access to the files and traversal of the directory. Export its absolute Docker host path as `LIFESYNC_SECRETS_DIR` in your shell. Also export `DB_HOST`, `DB_NAME`, `DB_USER` and optionally `DB_PORT`.

If another installation shares this host, export a unique `COMPOSE_PROJECT_NAME` and an unused `LIFESYNC_PORT` first. Use Compose with [!override and !reset support](https://docs.docker.com/reference/compose-file/merge/). Save this as `compose.external.yaml` beside `compose.host.yaml`. The override replaces the bundled API settings so the private database's TLS exception cannot carry over. Omit `PGSSLROOTCERT` if the server certificate chains to a CA trusted by the API image. Keep the existing JWT settings when upgrading.

```yaml
services:
  database:
    profiles: [bundled]
  api:
    depends_on: !reset {}
    volumes:
      - "${LIFESYNC_SECRETS_DIR:?Set LIFESYNC_SECRETS_DIR}:/run/secrets:ro"
    environment: !override
      ASPNETCORE_ENVIRONMENT: Production
      ASPNETCORE_HTTP_PORTS: "8080"
      SECRETS_PATH: /run/secrets
      JWT_ISSUER: lifesync
      JWT_AUDIENCE: lifesync-web
      JWT_EXPIRY_MINUTES: "30"
      TRUSTED_WEB_NETWORK: ${TRUSTED_WEB_NETWORK:-}
      DB_HOST: ${DB_HOST:?Set DB_HOST}
      DB_PORT: ${DB_PORT:-5432}
      DB_NAME: ${DB_NAME:?Set DB_NAME}
      DB_USER: ${DB_USER:?Set DB_USER}
      DB_VERIFY_TLS: "true"
      PGSSLROOTCERT: /run/secrets/ca.crt
```

```sh
docker compose --env-file /dev/null -f compose.host.yaml -f compose.external.yaml config --services
```

Confirm that only `api` and `web` are listed. Check that the exported database name and host identify the intended database before starting. On Linux, `--env-file /dev/null` prevents Compose from loading a development `.env` file.

```sh
docker compose --env-file /dev/null -f compose.host.yaml -f compose.external.yaml up -d --build --wait
```

Use the same exported settings, `--env-file` and both Compose files for every command. If the images are already built for this project, use `--no-build` in place of `--build`. Production verifies the certificate and host name by default. If verification fails, check the DNS name and CA file. Keep `DB_VERIFY_TLS` enabled for external databases.

You can run the whole stack with Docker (no local PostgreSQL installation required), or run each project manually.

### With Docker

This is the fastest way to get everything running. It builds and starts the API, both frontends, and PostgreSQL 17 in containers.

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose) installed and running.

**Steps:**

1. Create a repository-root `.env` with the keys above, using `DB_HOST=database` and `DB_PORT=5432`. Add `ASPNETCORE_ENVIRONMENT=Development` and `NETWORK_NAME=life-sync-network`. PostgreSQL initializes the database and role from these settings on first use of the new volume. From the repository root, start all services:
   ```bash
   docker compose up -d --wait
   ```
   The first run builds the images and applies the database setup; subsequent runs reuse them.

2. Once the containers are healthy, access the apps:
   - API: `http://localhost:7200`
   - React frontend: `http://localhost:4200`
   - Angular frontend: `http://localhost:4300`
   - PostgreSQL 17: `127.0.0.1:5433`. Set `POSTGRES_HOST_PORT` in `.env` to change the host port. Keep `DB_PORT=5432` for the API container.

3. To stop the stack (keeps the database volume):
   ```bash
   docker compose down
   ```

### Locally

#### 1. Run the Backend API

1. **Start the API:**
   - Navigate to your ASP.NET Core backend project folder.
   - Run:
     ```bash
     dotnet run
     ```
   - Your backend server will start (by default, it listens on a port such as `http://localhost:5000` or as configured in your project).

2. **Verify the API:**
   - Open your browser and navigate to the API’s URL (e.g., `http://localhost:5000`) to confirm that it is running properly.

---

#### 2. Run the React Frontend

1. **Install Dependencies:**
   - Navigate to your React project folder.
   - Run:
     ```bash
     npm install
     ```

2. **Start the Frontend:**
   - Once the dependencies are installed, run:
     ```bash
     npm start
     ```
   - The frontend should start automatically (typically on port 3000 or 4200). If it doesn’t open automatically, navigate to the URL provided in the terminal.

---

## Quick Start with LifeSync StartupScripts

Instead of running the backend API and React frontend manually, you can simply use the provided LifeSync shortcut located in the `LifeSync.StartupScripts` folder. This shortcut automates the process of launching both the backend and frontend with one click.
