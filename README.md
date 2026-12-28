# LifeSync

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
  - [With Docker](#with-docker)
  - [Self-Hosting](#self-hosting)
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

### Self-Hosting

LifeSync can run on your own Linux computer for daily use, with its own database, random secrets and restart after a reboot. Only that computer can open it by default. Follow the [self-hosting guide](docs/self-hosting.md) to install, back up, restore and update it.

Do not put LifeSync on the internet: anyone who reaches the page can register.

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
