# LifeSync

**Your life, in one place.**

LifeSync is a collection of personal tools built to work together. You can host it yourself and keep your data on your own machine.

## Tools

### Money

Track your income, expenses and savings. See where your money goes and how much you have left.

![Money showing a month’s salary, groceries, dinner with friends and a contribution to an emergency fund](docs/images/money.png)

LifeSync is available in English, Bulgarian, Ukrainian and Russian. You can export your account data as JSON and import it again.

## Getting started

The quickest way to try LifeSync is with Docker. You’ll need Git and [Docker Engine 28 or later](https://docs.docker.com/get-started/get-docker/) with Docker Compose.

```bash
git clone https://github.com/nankoviliya/LifeSync.git
cd LifeSync
docker compose up -d --build --wait
```

Open [localhost:4200](http://localhost:4200) and create an account.

Run `docker compose down` when you’re done. Your data stays in the database volume.

## Self-hosting

The quick start uses shared development credentials. For everyday use, follow the [self-hosting guide](docs/self-hosting.md) for installation, backups, updates and recovery.

Keep your installation private. Anyone who can reach the app can register.

## Development

- **Backend** — .NET 10, FastEndpoints, Entity Framework Core
- **Frontend** — React, TypeScript, Vite
- **Database** — PostgreSQL 17

There’s also an experimental Angular client.

<details>
<summary>Docker ports and local settings</summary>

| Service | Default address |
| --- | --- |
| React | http://localhost:4200 |
| Angular | http://localhost:4300 |
| API health check | http://localhost:7200/health/ready |
| PostgreSQL | `localhost:5433` |

To override the defaults, create a `.env` file in the repository root.

- `POSTGRES_HOST_PORT` changes the port on your computer.
- `DB_NAME`, `DB_USER` and `DB_PASSWD` set up a new database. Avoid single quotes in these values. If you already have a database volume, keep its original settings.
- `JWT_SECRET_KEY` sets the signing key. Use at least 32 characters.

</details>

### Run the API and React locally

To see your changes without rebuilding images, run just PostgreSQL in Docker. You’ll also need the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) and [Node.js 24](https://nodejs.org/).

If you tried the full Docker setup, run `docker compose down` first to free the API and React ports. Start both terminals in the repository root.

**One-time setup**

Set up the local HTTPS certificate.

```bash
dotnet dev-certs https
```

Set the .NET user secrets you haven’t already configured. These examples use the Docker defaults. If you changed them, match the database name, user, password and host port in the connection string.

```bash
dotnet user-secrets --project src/backend/src/LifeSync.API set "ConnectionStrings:LifeSync" "Host=localhost;Port=5433;Database=LifeSync;Username=lifesync;Password=development-only"
dotnet user-secrets --project src/backend/src/LifeSync.API set "Jwt:SigningKey" "development-only-signing-key-32-chars"
```

Add or update this line in `src/frontend/life-sync-react-client/.env.local`. Create the file if it doesn’t exist.

```dotenv
VITE_APP_API_URL=https://localhost:7200/api/
```

**Terminal 1 — Database and API**

```bash
docker compose up -d --wait database
dotnet run --project src/backend/src/LifeSync.API
```

The API applies migrations on startup. Open the [API health check](https://localhost:7200/health/ready) and accept the local development certificate if prompted.

**Terminal 2 — React**

```bash
cd src/frontend/life-sync-react-client
npm ci
npm start
```

Open [https://localhost:4200](https://localhost:4200). React uses its own development certificate, so you may see a second prompt.

### Run the backend tests

Keep Docker running. The integration tests start their own PostgreSQL container. Run the tests from the repository root.

```bash
cd src/backend
dotnet test
```
