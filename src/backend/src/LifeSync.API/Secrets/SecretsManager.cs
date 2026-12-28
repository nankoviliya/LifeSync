using LifeSync.API.Secrets.Common;
using LifeSync.API.Secrets.Contracts;
using LifeSync.API.Secrets.Exceptions;
using LifeSync.API.Secrets.Models;
using Npgsql;

namespace LifeSync.API.Secrets;

/// <summary>
/// Loads secrets from application configuration
/// To see more about local secrets storage -
/// <see cref="https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0&tabs=windows"/>
/// </summary>
/// <param name="configuration"></param>
public class SecretsManager(
    ISecretsProvider secretsProvider)
    : ISecretsManager
{
    public async Task<string> GetConnectionStringAsync()
    {
        var appSecrets = await secretsProvider.GetAppSecretsAsync();

        if (appSecrets is null || appSecrets.Database is null)
        {
            throw new SecretsRetrievalException(SecretsConstants.DatabaseSecretsNotFoundMessage);
        }
        
        var dbSecret = appSecrets.Database;

        return new NpgsqlConnectionStringBuilder
        {
            Host = dbSecret.Host,
            Port = dbSecret.Port,
            Database = dbSecret.DbInstanceIdentifier,
            Username = dbSecret.Username,
            Password = dbSecret.Password
        }.ConnectionString;
    }

    public async Task<JwtSecrets> GetJwtSecretsAsync()
    {
        var appSecrets = await secretsProvider.GetAppSecretsAsync();

        if (appSecrets is null || appSecrets.JWT is null)
        {
            throw new SecretsRetrievalException(SecretsConstants.JWTSecretsNotFoundMessage);
        }

        return appSecrets.JWT;
    }
}
