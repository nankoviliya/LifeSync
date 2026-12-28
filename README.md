# LifeSync

LifeSync helps you keep track of your personal money: income, expenses, savings and balance. You can filter transactions, and export or import your account data. It works in English, Bulgarian, Ukrainian and Russian.

![Money page with income, expenses, savings and balance](docs/images/money.png)

It has a .NET 10 API, a React frontend and a PostgreSQL 17 database. An Angular frontend is in an early stage.

## Start it with Docker

You need Git and [Docker](https://docs.docker.com/get-started/get-docker/) with Docker Compose. From the repository root, run:

```bash
docker compose up -d --build --wait
```

Then open `http://localhost:4200` and create an account.

| What | Address |
|---|---|
| React frontend | `http://localhost:4200` |
| Angular frontend | `http://localhost:4300` |
| API | `http://localhost:7200` |
| PostgreSQL | `localhost:5433` |

Only your computer can reach these addresses. The default passwords are for development only. `docker compose down` stops everything and keeps your data.

To change the defaults, set `DB_NAME`, `DB_USER`, `DB_PASSWD`, `JWT_SECRET_KEY` (at least 32 characters) or `POSTGRES_HOST_PORT` in a `.env` file in the repository root. The `DB_*` values must not contain a single quote. PostgreSQL uses them only when it creates the database, so keep the `.env` of an existing one.

## Host it yourself

To use LifeSync every day on your own Linux computer, follow the [self-hosting guide](docs/self-hosting.md). It covers installation, backups and updates.

Do not put LifeSync on the internet: anyone who reaches the page can register.

## Develop without rebuilding images

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) and [Node.js 24](https://nodejs.org/). The database still runs in Docker.

**1. Set up once**, from the repository root:

```bash
dotnet dev-certs https
dotnet user-secrets --project src/backend/src/LifeSync.API set "ConnectionStrings:LifeSync" "Host=localhost;Port=5433;Database=LifeSync;Username=lifesync;Password=development-only"
dotnet user-secrets --project src/backend/src/LifeSync.API set "Jwt:SigningKey" "development-only-signing-key-32-chars"
echo 'VITE_APP_API_URL=https://localhost:7200/api/' > src/frontend/life-sync-react-client/.env.local
```

**2. Start the database and the API.** The API applies database migrations when it starts.

```bash
docker compose up -d --wait database
dotnet run --project src/backend/src/LifeSync.API
```

**3. Start React** in a second terminal:

```bash
cd src/frontend/life-sync-react-client
npm ci
npm start
```

Open `https://localhost:7200/health/ready` once and accept the certificate warning. Then open `https://localhost:4200` and accept it there too.

If the full Docker setup is running, stop it first with `docker compose down`, because it uses the same ports.

## Run the tests

The integration tests need Docker. They start their own database.

```bash
cd src/backend
dotnet test
```
