# LifeSync

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Self-Hosting](#self-hosting)
  - [What you need](#what-you-need)
  - [Install](#install)
  - [Settings](#settings)
  - [Everyday commands](#everyday-commands)
  - [HTTPS and access from other devices](#https-and-access-from-other-devices)
  - [Where your data lives](#where-your-data-lives)
  - [Back up](#back-up)
  - [Restore](#restore)
  - [Update](#update)
  - [Troubleshooting](#troubleshooting)
  - [Upgrading an existing Production deployment](#upgrading-an-existing-production-deployment)
  - [External PostgreSQL in Production](#external-postgresql-in-production)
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

## Self-Hosting

Run LifeSync on your own machine with Docker. One command starts the web app, the API and PostgreSQL 17. Only the web app is reachable, and only from the machine itself until you add HTTPS.

### What you need

- A 64-bit Linux machine, ARM64 (such as a Raspberry Pi 4 or 5) or x86-64.
- [Docker Engine](https://docs.docker.com/engine/install/) with the Compose plugin, version [2.24.4](https://github.com/docker/compose/releases/tag/v2.24.4) or newer. Check with `docker compose version`. Your user must be [allowed to run Docker](https://docs.docker.com/engine/install/linux-postinstall/).
- Git.

### Install

```sh
(umask 022 && git clone https://github.com/nankoviliya/LifeSync.git)
cd LifeSync
docker compose -f compose.host.yaml run --rm setup
docker compose -f compose.host.yaml up -d --build --wait
```

Open http://localhost:8088 and register an account. The first build takes several minutes. If the machine has no screen, run `ssh -L 8088:localhost:8088 <machine>` on your computer and open the same address there.

The `umask` part keeps the files readable for the containers. `setup` creates random passwords and keys once and never prints them. Running it again checks them and changes nothing.

Keep this folder for hosting only and use another clone for development. Run every command below from this folder.

### Settings

The defaults work without any configuration. To change something, create a file named `.env` in the LifeSync folder. Compose reads it on every command, and Git ignores it.

```sh
LIFESYNC_PORT=8090
```

| Setting | Default | What it does |
| --- | --- | --- |
| `LIFESYNC_PORT` | `8088` | Port of the web app on this machine. |
| `COMPOSE_PROJECT_NAME` | `lifesync-portable` | Name of the installation. Its containers and data belong to this name. |
| `TRUSTED_PROXY_IP` | `127.0.0.1` | Address of your HTTPS proxy as the web container sees it. |
| `TRUSTED_WEB_NETWORK` | empty | Network of the web container, so the API accepts visitor addresses from it. |

Apply a change with `docker compose -f compose.host.yaml up -d --wait`. The `restart` command does not apply it.

Choose `COMPOSE_PROJECT_NAME` before the first setup. Changing it later points Compose to a different, empty installation. Your data stays under the old name. Variables exported in your shell win over `.env`.

Do not put passwords in `.env`. The database passwords and the sign-in key live in private Docker volumes and are never printed.

### Everyday commands

The commands from here to [Update](#update) are for the bundled database. With an external database, use the command form in [that section](#external-postgresql-in-production) and your database's own backup tools.

```sh
docker compose -f compose.host.yaml ps                   # status
docker compose -f compose.host.yaml logs --tail 100 api  # logs, also for web and database
docker compose -f compose.host.yaml stop                 # stop, keeps everything
docker compose -f compose.host.yaml start                # start again
docker compose -f compose.host.yaml restart              # restart
```

LifeSync starts again after a reboot unless you stopped it.

**Never add `-v` to `docker compose down`.** It permanently deletes your data and secrets.

### HTTPS and access from other devices

`http://localhost:8088` works directly on the machine. For your home network or the internet, put a trusted HTTPS proxy in front. Sign-in cookies are marked Secure, so browsers do not keep you signed in over plain HTTP on other addresses. Keep the app port on `127.0.0.1` and expose only the proxy.

Prefer your home network or a VPN over the open internet. Anyone who can open the page can register an account, and the sign-in limit is shared, so a stranger can block sign-ins for everyone.

With [Caddy](https://caddyserver.com/docs/install) installed on the same machine, this is the whole `Caddyfile`:

```
lifesync.example.com {
    reverse_proxy 127.0.0.1:8088
}
```

Caddy gets a certificate for a public domain that points to your machine. For a name that exists only on your home network, add `tls internal` and install [Caddy's root certificate](https://caddyserver.com/docs/automatic-https#local-https) on each device. Caddy replaces forwarding headers sent by visitors. If you use another proxy, make it overwrite `X-Forwarded-For` with the single visitor address and `X-Forwarded-Proto` with `https`.

Sign-in works at this point, but all visitors share one request limit because LifeSync sees only the proxy. To pass on visitor addresses, look up the Docker network. Replace `lifesync-portable` if you changed the project name:

```sh
docker network inspect lifesync-portable_frontend --format '{{range .IPAM.Config}}TRUSTED_PROXY_IP={{.Gateway}} TRUSTED_WEB_NETWORK={{.Subnet}}{{end}}'
```

A proxy on the host reaches the web container through the network gateway, so the gateway is the address to trust. Put both values in `.env` on separate lines and apply them:

```sh
docker compose -f compose.host.yaml up -d --wait
```

Every program on this machine that can open the app port comes from the same gateway and can then claim any visitor address. Set these values only if you trust them all. Check the values again after `docker compose down`, because Docker may choose another network.

### Where your data lives

Three Docker volumes hold everything. Their names start with the project name.

| Volume | Contents |
| --- | --- |
| `lifesync-portable_data` | The PostgreSQL database |
| `lifesync-portable_api-secrets` | Database password and sign-in key for the API |
| `lifesync-portable_database-secrets` | Database passwords for PostgreSQL |

They survive rebuilds, updates and `docker compose down`. The secrets and the database belong together, so always back up all of them.

### Back up

LifeSync can keep running. Paste the whole block:

```sh
(
  set -eu
  umask 077
  backup="$HOME/lifesync-backups/$(date +%Y-%m-%d-%H%M%S)"
  mkdir -p "$backup.partial"
  git rev-parse HEAD > "$backup.partial/version.txt"
  docker compose -f compose.host.yaml exec -T database \
    pg_dump -U postgres -Fc lifesync > "$backup.partial/database.dump"
  docker compose -f compose.host.yaml exec -T database \
    pg_restore -f /dev/null < "$backup.partial/database.dump"
  docker compose -f compose.host.yaml run --rm -T --entrypoint tar setup \
    -c --numeric-owner -C / api database > "$backup.partial/secrets.tar"
  for secret in api/DB_PASSWD api/JWT_SECRET_KEY database/DB_PASSWD database/POSTGRES_PASSWORD; do
    tar -xOf "$backup.partial/secrets.tar" "$secret" | grep -Eq '^[0-9a-f]{128}$'
  done
  mv "$backup.partial" "$backup"
  echo "Backup complete: $backup"
)
```

The backup is good only if you see `Backup complete`. A folder ending in `.partial` is a failed backup.

The backup contains your financial data, passwords and keys. Anyone who has it can read your data and sign in as any user. The files are readable only by your user. Encrypt the folder before you copy it, and keep a copy on another machine.

### Restore

Always restore into a new, empty installation next to the original. The original keeps running and is never changed.

1. From the LifeSync folder, clone into a new folder next to it and switch to the version that made the backup. Use your own backup folder in the first line, and a folder name that does not exist yet. Continue only if there is no error:

   ```sh
   backup="$HOME/lifesync-backups/2026-01-31-120000"
   version="$(cat "$backup/version.txt")" &&
     cd .. &&
     (umask 022 && git clone https://github.com/nankoviliya/LifeSync.git LifeSync-restore &&
       git -C LifeSync-restore checkout --detach "$version") &&
     cd LifeSync-restore
   ```

2. Create `.env` in the new folder with an unused name and port:

   ```sh
   COMPOSE_PROJECT_NAME=lifesync-restore
   LIFESYNC_PORT=8089
   ```

3. Restore the secrets, then the database. Paste the whole block in the same terminal. It refuses to touch an installation that already contains anything:

   ```sh
   (
     set -eu
     docker compose -f compose.host.yaml run --rm -T --entrypoint sh setup -euc '
       for folder in /api /database "$PGDATA"; do
         files=$(ls -A "$folder")
         [ -z "$files" ] || { echo "Stopped: this installation is not empty." >&2; exit 1; }
       done
       tar -xp --numeric-owner -C /' < "$backup/secrets.tar"
     docker compose -f compose.host.yaml run --rm setup
     docker compose -f compose.host.yaml up -d --wait database
     docker compose -f compose.host.yaml exec -T database \
       pg_restore -U postgres -d lifesync --exit-on-error --single-transaction < "$backup/database.dump"
     echo "Restore complete"
   )
   ```

4. Continue only if you see `Restore complete`. Otherwise start again from step 1 with another folder and project name. Start LifeSync:

   ```sh
   docker compose -f compose.host.yaml up -d --build --wait
   ```

5. Open http://localhost:8089 in a private browser window. Sign in with your usual password and check your balance and transactions.

To switch over, run `docker compose -f compose.host.yaml stop` in the old folder. Set `LIFESYNC_PORT` in the new folder to the old port and run `docker compose -f compose.host.yaml up -d --wait` there. If you use trusted proxy settings, look up the values for the new project. Anything entered in the original after the backup is not in the copy. Keep the original until you are sure.

### Update

[Back up](#back-up) before `git pull`, so the backup records the version you are running. A restored folder stays on the version of its backup. Run `git switch main` there before its first update. Then run:

```sh
git pull &&
  docker compose -f compose.host.yaml pull database &&
  docker compose -f compose.host.yaml build --pull &&
  docker compose -f compose.host.yaml up -d --wait
```

This also installs security fixes for PostgreSQL 17 and the base images, so run it now and then even without a new LifeSync version. The API updates the database when it starts. Your data, secrets and sessions stay.

To go back, do not start an older version on the updated database. [Restore](#restore) the backup you made before the update. Its `version.txt` selects the matching old version.

### Troubleshooting

- **`Incomplete or inconsistent installation`** from `setup`: the secrets are missing, changed or do not match the existing database. Nothing was changed. Check that `COMPOSE_PROJECT_NAME` is the one you installed with. If this is a new installation without data, choose another `COMPOSE_PROJECT_NAME` and run `setup` again. If secrets are really lost, [restore](#restore) a backup into a new installation. Do not delete volumes to get past this message.
- **The database is unhealthy on the first start**: `setup` was probably skipped. Run it, then run the `up` command again.
- **`port is already allocated`** or **`address already in use`**: set another `LIFESYNC_PORT` in `.env` and run `up` again.
- **The API is unhealthy**: read `docker compose -f compose.host.yaml logs --tail 100 api database`. One error about `__EFMigrationsHistory` on the first start is normal. After fixing the cause, run the `up` command again.
- **You are signed out right after signing in**: you are using plain HTTP on an address other than `localhost`. Use [HTTPS](#https-and-access-from-other-devices).
- **Error 429, too many requests**: sign-ins and session renewals are limited to 5 in 5 minutes for the whole installation. Wait five minutes.
- **Certificate errors with an external database**: see [External PostgreSQL in Production](#external-postgresql-in-production).

### Upgrading an existing Production deployment

Production no longer retrieves credentials from AWS Secrets Manager. Before upgrading, set only the nonsecret connection and token settings in the environment (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `JWT_ISSUER`, `JWT_AUDIENCE` and `JWT_EXPIRY_MINUTES`). Set `SECRETS_PATH` to a protected directory mounted read-only into the API. Supply the existing database password and signing key as individual text files named `DB_PASSWD` and `JWT_SECRET_KEY`. The signing key must be at least 32 UTF-8 bytes. Keep the files stable during startup. Restart the API after changing them. Changing the signing key invalidates existing access tokens.

Production also verifies the database server's TLS certificate. Use [External PostgreSQL in Production](#external-postgresql-in-production) to run the stack with your existing database and credentials. The bundled setup accepts only secrets it generated itself.

For access from other devices, Production requires HTTPS termination at a trusted reverse proxy. Serve the web application and API on the same origin.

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

Confirm that only `api` and `web` are listed. Check that the exported database name and host identify the intended database before starting. On Linux, `--env-file /dev/null` makes Compose ignore the `.env` file, so export every setting in this mode.

```sh
docker compose --env-file /dev/null -f compose.host.yaml -f compose.external.yaml up -d --build --wait
```

Use the same exported settings, `--env-file` and both Compose files for every command. If the images are already built for this project, use `--no-build` in place of `--build`. Production verifies the certificate and host name by default. If verification fails, check the DNS name and CA file. Keep `DB_VERIFY_TLS` enabled for external databases.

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

You can run the whole stack with Docker (no local PostgreSQL installation required), or run each project manually.

### With Docker

This is the fastest way to get a development environment running. It builds and starts the API, both frontends, and PostgreSQL 17 in containers. To host LifeSync for real use, see [Self-Hosting](#self-hosting).

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose) installed and running.

**Steps:**

1. Create a repository-root `.env` with the keys above, using `DB_HOST=database` and `DB_PORT=5432`. Add `ASPNETCORE_ENVIRONMENT=Development` and `NETWORK_NAME=life-sync-network`. PostgreSQL initializes the database and role from these settings on first use of the new volume. From the repository root, start all services:
   ```bash
   docker compose up -d --wait
   ```
   The first run builds the images and applies the database setup; subsequent runs reuse them.

   The React container always calls the API through its own address at `/api/`, whatever its frontend `.env` says.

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
