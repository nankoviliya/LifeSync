# LifeSync

## Run LifeSync with Docker (Portable Self-Hosting)

Use this route to run the React frontend, .NET API and PostgreSQL 17 together with
no local database installation, no AWS account and no committed secrets.

**Prerequisites:**
- Docker Engine / Docker Desktop (Linux containers) with Docker Compose v2.20+
- Python 3.8+ (for one-time secret generation)
- Internet access on first build to pull base images and packages

The Dockerfiles use official multi-architecture base images (`postgres:17`,
`mcr.microsoft.com/dotnet/*:10.0`, `node:22-alpine`, `nginx:alpine`) and build
natively for both **ARM64** (e.g. Raspberry Pi 5) and **x86-64**.

### 1. First start

From the repository root (on Windows PowerShell replace `python3` with `py -3`):

```sh
python3 hosting/init.py
docker compose -f compose.host.yaml config -q
docker compose -f compose.host.yaml up -d --build --wait --wait-timeout 180
docker compose -f compose.host.yaml ps
```

Open **http://localhost:8088** in your browser. Use `localhost` so the browser
treats it as a secure context for HttpOnly auth cookies.

- Only the web container is bound to host loopback (`127.0.0.1:8088`).
- Nginx proxies `/api/` and `/health` to the API container and serves the React SPA.
- PostgreSQL has no host port and stores data in a persistent named Docker volume.
- The API runs with `ASPNETCORE_ENVIRONMENT=SelfHosted`, loads mounted secrets from
  `/run/secrets`, logs to container stdout and applies EF Core migrations on startup.
- Containers use `restart: unless-stopped` so they recover after host reboots while
  respecting manual `stop` commands. Do not expose this plain-HTTP setup directly
  to external networks without a TLS reverse proxy or private tunnel.

### 2. Stop, resume and update

Stop without removing data:

```sh
docker compose -f compose.host.yaml stop
```

Resume without rebuilding:

```sh
docker compose -f compose.host.yaml up -d --no-build --wait --wait-timeout 180
```

Rebuild after pulling source changes (back up PostgreSQL first):

```sh
docker compose -f compose.host.yaml up -d --build --wait --wait-timeout 180
```

The named PostgreSQL volume persists across container replacements. Never delete
the volume to troubleshoot startup. To run a second isolated instance on the same
machine, give it a distinct Compose project name (`-p`), a different `LIFESYNC_PORT`
and its own initialized `hosting/secrets` directory.

### 3. Configuration and troubleshooting

No `.env` file is required. Optional shell overrides:

| Variable | Default | Notes |
| --- | --- | --- |
| `LIFESYNC_PORT` | `8088` | Loopback port on `127.0.0.1` |
| `LIFESYNC_DATABASE` | `lifesync` | Set before first database initialization |
| `LIFESYNC_USER` | `lifesync` | Set before first database initialization |
| `LIFESYNC_ISSUER` | `lifesync-host` | JWT issuer |
| `LIFESYNC_AUDIENCE` | `lifesync-web` | JWT audience |
| `LIFESYNC_TOKEN_MINUTES` | `30` | Access token lifetime |

- `hosting/init.py` refuses to overwrite existing files in `hosting/secrets/`.
  Keep `hosting/secrets/` private, outside Git and backed up securely — new
  credentials will not unlock an existing PostgreSQL volume.
- To diagnose startup issues locally:
  ```sh
  docker compose -f compose.host.yaml ps -a
  docker compose -f compose.host.yaml logs --tail 50 web api database
  ```
- A `200 OK` (`Healthy`) response from `http://localhost:8088/health` confirms
  both Nginx and the API are up.

### 4. Migrating an account via JSON export/import

LifeSync supports migrating data between installations (for example from a
Windows SQL Server instance to a Raspberry Pi PostgreSQL instance) using the
built-in JSON account export and import:

1. **Keep the source installation and database intact.** Treat exported JSON
   files as private financial data and store them outside Git repositories.
2. **Test with synthetic data first** before exporting real personal records.
3. Export your account JSON from the source installation (`GET /api/accountExport?Format=Json`
   or via the Profile page).
4. Register and sign in to a **new, empty destination account** and import the
   JSON file once (`POST /api/accountImport` or via the Profile page).
   - The importer resolves languages by `LanguageCode`, accepts both named
     (`"Needs"`, `"Wants"`, `"Savings"`) and numeric `ExpenseType` values, and
     normalizes SQL Server `DateTimeKind.Unspecified` timestamps to UTC for
     PostgreSQL.
   - Importing into an account that already has transactions is rejected to
     prevent duplicate transactions on accidental retries.
   - Account identity, login credentials and original transaction GUIDs do not
     transfer.
5. Export again from the destination account and verify balance, currency,
   language, transaction counts, amounts, dates, descriptions and expense types
   match before retiring the old installation.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Native Development Setup](#native-development-setup)
- [Quick Start with LifeSync StartupScripts](#quick-start-with-lifesync-startupscripts)

## Project Overview

LifeSync aims to provide a unified platform for managing personal tasks on a daily basis. The application is divided into three main projects:

1. **LifeSync.API**: The backend API developed using .NET, responsible for handling business logic and data management.
2. **LifeSync.Client**: The frontend application built with React and TypeScript, offering an intuitive user interface for interacting with the API.
3. **LifeSync.Tests.Unit** & **LifeSync.Tests.Integration**: Unit and integration test suites written in .NET xUnit.

## Features

- **Personal Finance Management**: Track income and expenses.
- **User Profile**: Track and manage personal balance, language and account export/import.
- **User Authentication**: Secure login, refresh tokens and user management.

## Technologies Used

- **Backend**: .NET 10, ASP.NET Core, FastEndpoints, Entity Framework Core
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Testing**: xUnit, FluentAssertions, NSubstitute, Testcontainers.PostgreSql
- **Database**: PostgreSQL 17

## Native Development Setup

If you prefer running services natively without `compose.host.yaml`:

### 1. PostgreSQL

Install PostgreSQL 17 (default port `5432`) or start the dev Compose stack with
`docker compose up -d --wait`.

### 2. Local Secrets for ASP.NET Core

```bash
cd src/backend/src/LifeSync.API
dotnet user-secrets init
dotnet user-secrets set "AppSecrets:JWT:SecretKey" "YOUR_SECRET_KEY"
dotnet user-secrets set "AppSecrets:Database:Username" "postgres"
dotnet user-secrets set "AppSecrets:Database:Password" "YOUR_DB_PASSWORD"
```

### 3. Migrations and Running

```bash
# Backend API
cd src/backend/src/LifeSync.API
dotnet ef database update
dotnet run

# React frontend
cd src/frontend/life-sync-react-client
npm ci
npm run dev
```

## Quick Start with LifeSync StartupScripts

On Windows, you can use the helper scripts in `LifeSync.StartupScripts` to
launch the native backend and frontend together.
