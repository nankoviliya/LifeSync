# Stage 1: Build and publish
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /app

# restore
COPY .editorconfig /app/
COPY src/LifeSync.API/LifeSync.API.csproj LifeSync.API/

WORKDIR /app/LifeSync.API
RUN dotnet restore

COPY ./src /app
RUN dotnet publish "LifeSync.API.csproj" -c Release -o /out && chmod -R a+rX /out

# Stage 2: Run
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS run
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /out ./
EXPOSE 8080
USER $APP_UID
ENTRYPOINT [ "dotnet", "LifeSync.API.dll" ]
