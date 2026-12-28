# CLAUDE.md - LifeSync AI Assistant Guide

> **Last Updated**: 2025-11-29
> **Purpose**: Guide description for AI-assistant

---

## Project Overview

**LifeSync** is a platform for managing personal daily tasks.

### Project Philosophy

- **Security First**: Proper authentication, authorization, and input validation
- **Clean and concise**: Always try first to implement in the most simple and concise way
- **Stack**: .NET 10, ASP.NET Core, React, Angular

---

## Repository Structure

```
LifeSync/
├── .github/workflows/          # CI/CD pipelines
├── .claude/                    # AI assistant documentation
│   └── CLAUDE.md              # This file
├── src/
│   ├── backend/               # .NET 10 API (FastEndpoints, EF Core, PostgreSQL)
│   ├── frontend/
│   │   ├── life-sync-react-client/    # React + TypeScript + Vite
│   │   └── life-sync-angular-client/  # Angular 19
│   └── scripts/               # Development scripts
├── compose.yaml               # Shared services
├── compose.override.yaml      # Development settings, loaded automatically
├── compose.production.yaml    # Private installation, see docs/self-hosting.md
├── hosting/                   # Creates the production secrets
└── README.md
```

---

## Technology Stack

### Backend

- **.NET 10** with C# 14
- **FastEndpoints** for API endpoints (replaces MVC controllers)
- **Entity Framework Core 10** with PostgreSQL
- **ASP.NET Core Identity** + JWT authentication
- **Serilog** for structured logging
- **xUnit** for testing

### Frontend

- **React 18** (TypeScript, Vite, TanStack Query, PrimeReact, i18next)
- **Angular 19** (TypeScript)

### Infrastructure

- **Docker & Docker Compose** for development
- **GitHub Actions** for CI/CD
- **Environment variables** for production secrets

---

## Development Workflows

### Local Development

**Backend Setup:**

```bash
cd src/backend/src/LifeSync.API
dotnet user-secrets set "ConnectionStrings:LifeSync" "Host=localhost;Database=LifeSync;Username=YOUR_USER;Password=YOUR_PASS"
dotnet user-secrets set "Jwt:SigningKey" "YOUR_KEY"  # at least 32 characters
cd ../..
dotnet ef database update --project src/LifeSync.API
dotnet run --project src/LifeSync.API
```

**Frontend Setup:**

```bash
cd src/frontend/life-sync-react-client  # or life-sync-angular-client
npm install
npm start
```

**Docker Development:**

```bash
docker compose up -d --build --wait  # Starts API, frontends, and PostgreSQL
```

### Git Workflow

- **Branch naming**: `feature/`, `fix/`, `hotfix/`
- **Commit format**: Conventional commits (`feat:`, `fix:`, `docs:`, etc.)
- **CI/CD**: GitHub Actions runs on push/PR to `main` (restore, build, test)

---

## Key Conventions

### Backend (.NET)

- **File-scoped namespaces** (C# 10+)
- **Explicit types** (avoid `var` unless obvious)
- **Nullable reference types** enabled
- **TreatWarningsAsErrors**: true (builds fail on warnings)
- See `src/backend/.editorconfig` for complete style rules

### Frontend

- **TypeScript strict mode**
- **Functional components** (React)
- **Component naming**: PascalCase for components, camelCase for functions

---

## Common Tasks

### Add New API Endpoint

1. Create feature folder: `Features/MyFeature/`
2. Add `MyFeatureEndpoint.cs`, request/response models, validator
3. Create service interface and implementation
4. Register service in `Extensions/ServiceCollectionExtensions.cs`
5. Write unit tests in `tests/LifeSync.Tests.Unit/`
6. Write integration tests in `tests/LifeSync.Tests.Integration/`

---

## Security Guidelines

- **Never commit secrets**: Use user-secrets (dev) or environment variables or `/run/secrets` files (prod)
- **Always validate input**: Use FluentValidation
- **Parameterized queries**: Use EF Core LINQ (avoid raw SQL)
- **Rate limiting**: Apply to public endpoints
- **CORS**: Restrict to trusted origins only
- **JWT secrets**: Strong, randomly generated
- **HTTPS**: Always in production

---

## Testing

- **Framework**: xUnit
- **Pattern**: AAA (Arrange, Act, Assert)
- **Naming**: `MethodName_Scenario_ExpectedBehavior`
- **Run**: `cd src/backend && dotnet test`

---

## External Resources

- [.NET 10 Documentation](https://learn.microsoft.com/en-us/dotnet/)
- [FastEndpoints Documentation](https://fast-endpoints.com/)
- [Entity Framework Core](https://learn.microsoft.com/en-us/ef/core/)
- [React Documentation](https://react.dev/)
- [Angular Documentation](https://angular.dev/)

---

## AI Assistant Guidelines

### Best Practices

1. **Always read files before modifying** - Never propose changes to unread code
2. **Follow existing patterns** - Match feature-based structure and conventions
3. **Check for warnings** - Build must succeed without warnings
4. **Consider security** - Auth, validation, rate limiting, secrets management

### When Adding Features

- Review similar features first
- Plan database changes carefully
- Write testable code

### When Reviewing Code

- Correctness, security, performance, maintainability
- Adequate test coverage
- Follows conventions and best practices

---

**For AI Assistants**:

- When answers coding question always in the first place try to return simplest and most concise solution. Try to not overcomplicate and make pre-mature optimizations.
- When reporting information to me, be extremely concise and sacrifice grammar for the sake of concision.
- Output an overview of every single dimension of my request. Find points of uncertainty. Then, ask me as many clarifying questions as possible.
- Never commit or push anything until I see the changes and approve them
- Keep .md files concise and clean
- Try not to create a lot of .md files. Keep all the info inside the main README.md or CLAUDE.md files
