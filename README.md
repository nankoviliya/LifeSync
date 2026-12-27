# LifeSync

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
  - [With Docker](#with-docker)
  - [Private Installation on a Raspberry Pi](#private-installation-on-a-raspberry-pi)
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

The API needs two settings. In `src/backend/src/LifeSync.API`, set them once and run the API in the Development environment:

```bash
dotnet user-secrets set "ConnectionStrings:LifeSync" "Host=localhost;Database=LifeSync;Username=<role>;Password=<password>"
dotnet user-secrets set "Jwt:SigningKey" "<random key, at least 32 characters>"
```

The API does not start if one is missing or the key is too short. Outside Development, supply them as the environment variables `ConnectionStrings__LifeSync` and `Jwt__SigningKey`, or as files with those names in `/run/secrets`. A file wins over an environment variable. `Jwt:Issuer` and `Jwt:Audience` default to `LifeSync`.

To apply migrations manually, run `dotnet ef database update` from the same directory with `ASPNETCORE_ENVIRONMENT=Development`.

---

## Running the Application

You can run the whole stack with Docker (no local PostgreSQL installation required), or run each project manually.

### With Docker

This is the fastest way to get everything running. It builds and starts the API, both frontends, and PostgreSQL 17 in containers.

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose) installed and running.

**Steps:**

1. From the repository root, start all services:
   ```bash
   docker compose up -d --build --wait
   ```
   This builds the images from the current code and applies the database migrations. No `.env` is needed. The default database password and signing key are for development only.

2. Once the containers are healthy, access the apps:
   - API: `http://localhost:7200`. `/health/live` answers while the API runs, `/health/ready` also checks the database.
   - React frontend: `http://localhost:4200`. It forwards `/api/` to the API.
   - Angular frontend: `http://localhost:4300`
   - PostgreSQL 17: `127.0.0.1:5433`

   All ports are reachable only from this computer.

3. To stop the stack (keeps the database volume):
   ```bash
   docker compose down
   ```

A `.env` in the repository root can override `DB_NAME`, `DB_USER`, `DB_PASSWD`, `JWT_SECRET_KEY` (at least 32 characters) and `POSTGRES_HOST_PORT`. The `DB_*` values must not contain a single quote. PostgreSQL uses the three `DB_*` values only when it creates the volume, so keep the `.env` of an existing database.

### Private Installation on a Raspberry Pi

This runs LifeSync for your own daily use. It starts again by itself after a reboot. You need a 64-bit Raspberry Pi OS with Git, [Docker Engine and Docker Compose](https://docs.docker.com/engine/install/debian/), and [permission to use Docker without `sudo`](https://docs.docker.com/engine/install/linux-postinstall/#manage-docker-as-a-non-root-user). Copy each block as a whole.

Run only one private installation per computer. A second copy replaces the first, even on another port.

> **Three things can lose your data:**
> - `docker compose down -v` deletes the database. To stop LifeSync, use `docker compose down` without `-v`. To start it again, use `docker compose up -d --wait`.
> - `git clean -fdx` deletes `.env` and `secrets/`. See [If `secrets/` is lost](#if-secrets-is-lost).
> - The database password is set at the first start. Changing the files in `secrets/` later locks LifeSync out of its database.

#### Install

```bash
git clone https://github.com/nankoviliya/LifeSync.git ~/lifesync &&
  cd ~/lifesync &&
  echo 'COMPOSE_FILE=compose.yaml:compose.production.yaml' >> .env &&
  hosting/create-secrets.sh &&
  docker compose up -d --build --wait
```

The first start takes several minutes. It worked if the last lines say `Healthy`. If not, run `docker compose ps` and `docker compose logs`.

Run all later commands in `~/lifesync`. In a new terminal, type `cd ~/lifesync` first.

#### Open it

On the Pi, open `http://localhost:8090` in Chromium or Firefox and register. Other devices need [HTTPS](#open-it-from-other-devices).

If your Pi has no screen, run `ssh -L 8090:localhost:8090 -L 8091:localhost:8091 USER@PI-NAME.local` on your computer and open the same address there.

To use another port, add a line such as `LIFESYNC_PORT=8095` to `.env` and run `docker compose up -d --wait`.

#### Back up

```bash
mkdir -p -m 700 ~/lifesync-backups
(
  umask 077
  file=~/lifesync-backups/$(date +%Y-%m-%d-%H%M%S)-$(git rev-parse --short HEAD).dump
  docker compose exec -T database pg_dump -U lifesync -Fc lifesync < /dev/null > "$file.partial" &&
    mv "$file.partial" "$file" &&
    echo "Backup saved: $file" ||
    echo "BACKUP FAILED. Do not use $file.partial" >&2
)
```

The backup is good only if you see `Backup saved`. The file name holds the date and the code version. The file holds your personal data, so only your user can read it. Copy it to another device too, because SD cards fail. You do not need to back up `secrets/`.

#### Restore a backup

First try the backup in a second, separate copy. Your real data is not touched. If you still have a copy from an earlier test, remove it first with the two commands below. Put the name of your backup in the first line:

```bash
backup=~/lifesync-backups/YOUR-FILE.dump
ls "$backup" &&
  docker compose -p lifesync-restore up -d --wait database &&
  docker compose -p lifesync-restore exec -T database pg_restore -U lifesync -d lifesync --exit-on-error --single-transaction < "$backup" &&
  LIFESYNC_PORT=8091 docker compose -p lifesync-restore up -d --build --wait &&
  echo "Restored: http://localhost:8091"
```

Only if you see `Restored`, open `http://localhost:8091` in a private browser window, sign in with your usual password and check your balance and transactions. Then remove the copy:

```bash
docker compose -p lifesync-restore down
docker volume rm lifesync-restore_postgres-data
```

To put the backup into your real installation, use this block. On a new Pi, do [Install](#install) and copy the backup file there first.

```bash
backup=~/lifesync-backups/YOUR-FILE.dump
ls "$backup" &&
  docker compose up -d --wait database &&
  docker compose stop react-frontend api &&
  docker compose exec -T database psql -U lifesync -d postgres -v ON_ERROR_STOP=1 -c "ALTER DATABASE lifesync RENAME TO lifesync_$(date +%Y%m%d%H%M%S)" -c "CREATE DATABASE lifesync" < /dev/null &&
  docker compose exec -T database pg_restore -U lifesync -d lifesync --exit-on-error --single-transaction < "$backup" &&
  docker compose exec -T database psql -U lifesync -d lifesync -v ON_ERROR_STOP=1 -c 'DELETE FROM "RefreshTokens"' < /dev/null &&
  echo "Backup restored"
```

If you see `Backup restored`, start LifeSync with `docker compose up -d --build --wait`. Everything entered after the backup is gone from the site. Everyone must sign in again, so that a session you signed out earlier does not come back. The replaced database stays inside PostgreSQL under a name with the date.

If you do not see `Backup restored`, do not start LifeSync. It would look empty. Fix the problem and run the block again.

#### Update

[Back up](#back-up) first. Then:

```bash
git switch main &&
  git pull --ff-only &&
  docker compose pull --ignore-buildable &&
  docker compose build --pull &&
  docker compose up -d --wait
```

If the update fails, run this block again or go back. Do not make a new backup: it would carry the wrong code version.

#### Go back after an update

Use the backup you made before the update.

1. Put it into your real installation as shown in [Restore a backup](#restore-a-backup), but do not start LifeSync yet.
2. Go back to the code version at the end of the backup's file name, and start:

   ```bash
   git checkout VERSION && docker compose up -d --build --wait
   ```

#### Open it from other devices

Browsers keep you signed in only over HTTPS. This starts [Caddy](https://caddyserver.com/), which adds HTTPS for your home network. If you changed `LIFESYNC_PORT`, use your port instead of 8090:

```bash
mkdir -p ~/lifesync-https
cat > ~/lifesync-https/Caddyfile <<EOF
https://$(hostname).local {
    tls internal
    reverse_proxy 127.0.0.1:8090
}
EOF
docker run -d --name lifesync-https --restart unless-stopped --network host \
  -v ~/lifesync-https/Caddyfile:/etc/caddy/Caddyfile:ro \
  -v lifesync-https:/data \
  caddy:2
```

Your devices must trust the certificate that Caddy created. Save it as a file:

```bash
docker cp lifesync-https:/data/caddy/pki/authorities/local/root.crt ~/lifesync-https/root.crt
```

Copy `root.crt` to each device and install it as a trusted CA certificate in the device settings. On an iPhone, also turn it on under General > About > Certificate Trust Settings. Then open `https://raspberrypi.local`, with your Pi's name instead of `raspberrypi`.

Do not open this port to the internet: anyone who reaches the page can register.

#### If `secrets/` is lost

Your data is still there. Create new secrets and give the database its new password:

```bash
cd ~/lifesync &&
  { grep -qs '^COMPOSE_FILE=' .env || echo 'COMPOSE_FILE=compose.yaml:compose.production.yaml' >> .env; } &&
  hosting/create-secrets.sh &&
  docker compose up -d --wait --force-recreate database &&
  docker compose exec -T database sh -c 'psql -U lifesync -d lifesync -v ON_ERROR_STOP=1 -v password="$(cat /run/secrets/postgres_password)"' <<< "ALTER ROLE lifesync PASSWORD :'password'" &&
  docker compose up -d --wait --force-recreate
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
