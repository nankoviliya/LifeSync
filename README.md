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
