using LifeSync.API.Secrets.Common;
using LifeSync.API.Secrets.Contracts;
using LifeSync.API.Secrets.Exceptions;
using LifeSync.API.Secrets.Models;
using System.Text;

namespace LifeSync.API.Secrets;

public class LocalSecretsProvider : ISecretsProvider
{
    private readonly IConfiguration _configuration;
    private readonly bool? _verifyTls;
    private readonly string? _databasePassword;
    private readonly string? _signingKey;

    public LocalSecretsProvider(IConfiguration configuration, IWebHostEnvironment environment)
    {
        _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));

        _verifyTls = configuration.GetValue<bool?>("DB_VERIFY_TLS") ?? (environment.IsProduction() ? true : null);

        if (!environment.IsDevelopment())
        {
            string? path = configuration["SECRETS_PATH"];
            if (string.IsNullOrWhiteSpace(path))
            {
                throw new InvalidOperationException("SECRETS_PATH configuration is required");
            }

            _databasePassword = ReadSecret(path, "DB_PASSWD");
            _signingKey = ReadSecret(path, "JWT_SECRET_KEY");
            if (Encoding.UTF8.GetByteCount(_signingKey) < 32)
            {
                throw new InvalidOperationException("JWT_SECRET_KEY must contain at least 32 bytes");
            }
        }
    }

    private static string ReadSecret(string path, string name)
    {
        try
        {
            string value = File.ReadAllText(Path.Combine(path, name)).TrimEnd('\r', '\n');
            return !string.IsNullOrWhiteSpace(value)
                ? value
                : throw new InvalidOperationException($"{name} file is empty");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            throw new InvalidOperationException($"Cannot read {name} file", ex);
        }
    }

    public Task<AppSecrets> GetAppSecretsAsync()
    {
        try
        {
            var appSecrets = new AppSecrets
            {
                DbUser = _configuration["DB_USER"] ?? throw new InvalidOperationException("DB_USER configuration is required"),
                DbPasswd = _databasePassword ?? _configuration["DB_PASSWD"] ?? throw new InvalidOperationException("DB_PASSWD configuration is required"),
                DbHost = _configuration["DB_HOST"] ?? throw new InvalidOperationException("DB_HOST configuration is required"),
                DbPort = _configuration.GetValue<int?>("DB_PORT") ?? throw new InvalidOperationException("DB_PORT configuration is required"),
                DbVerifyTls = _verifyTls,
                DbName = _configuration["DB_NAME"] ?? throw new InvalidOperationException("DB_NAME configuration is required"),
                JwtSecretKey = _signingKey ?? _configuration["JWT_SECRET_KEY"] ?? throw new InvalidOperationException("JWT_SECRET_KEY configuration is required"),
                JwtIssuer = _configuration["JWT_ISSUER"] ?? throw new InvalidOperationException("JWT_ISSUER configuration is required"),
                JwtAudience = _configuration["JWT_AUDIENCE"] ?? throw new InvalidOperationException("JWT_AUDIENCE configuration is required"),
                JwtExpiryMinutes = _configuration.GetValue<int?>("JWT_EXPIRY_MINUTES") ?? throw new InvalidOperationException("JWT_EXPIRY_MINUTES configuration is required")
            };

            return Task.FromResult(appSecrets);
        }
        catch (Exception ex)
        {
            throw new SecretsRetrievalException(SecretsConstants.ApplicationSecretsRetrievalErrorMessage, ex);
        }
    }
}