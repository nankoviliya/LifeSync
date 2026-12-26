using LifeSync.API.Secrets.Common;
using LifeSync.API.Secrets.Contracts;
using LifeSync.API.Secrets.Exceptions;
using LifeSync.API.Secrets.Models;
using Npgsql;

namespace LifeSync.API.Secrets;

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

        var connection = new NpgsqlConnectionStringBuilder
        {
            Host = dbSecret.Host,
            Port = dbSecret.Port,
            Database = dbSecret.DbInstanceIdentifier,
            Username = dbSecret.Username,
            Password = dbSecret.Password
        };
        if (appSecrets.DbVerifyTls is bool verifyTls)
        {
            connection.SslMode = verifyTls ? SslMode.VerifyFull : SslMode.Disable;
        }

        return connection.ConnectionString;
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