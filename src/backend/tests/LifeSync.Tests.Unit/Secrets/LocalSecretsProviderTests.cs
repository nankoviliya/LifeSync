using FluentAssertions;
using LifeSync.API.Extensions;
using LifeSync.API.Secrets.Common;
using LifeSync.API.Secrets.Contracts;
using LifeSync.API.Secrets.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Npgsql;
using NSubstitute;
using System.Text;

namespace LifeSync.Tests.Unit.Secrets;

public class LocalSecretsProviderTests
{
    private readonly AppSecrets expectedSecrets = new AppSecrets
    {
        DbName = "TestDb",
        DbUser = "admin",
        DbPasswd = "YourStrongPassword123!",
        DbHost = "localhost",
        DbPort = 1433,
        JwtSecretKey = "TestSigningKey",
        JwtIssuer = "TestIssuer",
        JwtAudience = "TestAudience",
        JwtExpiryMinutes = 10
    };

    private IConfiguration CreateValidMockConfiguration()
    {
        var configurationJson = @"
            {
                ""JWT_SECRET_KEY"": ""TestSigningKey"",
                ""JWT_ISSUER"": ""TestIssuer"",
                ""JWT_AUDIENCE"": ""TestAudience"",
                ""JWT_EXPIRY_MINUTES"": 10,
                ""DB_USER"": ""admin"",
                ""DB_PASSWD"": ""YourStrongPassword123!"",
                ""DB_HOST"": ""localhost"",
                ""DB_PORT"": 1433,
                ""DB_NAME"": ""TestDb""
            }";

        var builder = new ConfigurationBuilder()
            .AddJsonStream(new MemoryStream(Encoding.UTF8.GetBytes(configurationJson)));

        return builder.Build();
    }

    private static ServiceProvider CreateServices(IConfiguration configuration, string environmentName)
    {
        var environment = Substitute.For<IWebHostEnvironment>();
        environment.EnvironmentName.Returns(environmentName);
        var services = new ServiceCollection();
        services.AddSingleton(environment);
        services.AddSingleton(configuration);
        services.AddApplicationSecrets();
        return services.BuildServiceProvider();
    }

    [Fact]
    public async Task GetAppSecretsAsync_Development_ReadsConfiguration()
    {
        using ServiceProvider services = CreateServices(CreateValidMockConfiguration(), Environments.Development);

        AppSecrets result = await services.GetRequiredService<ISecretsProvider>().GetAppSecretsAsync();

        result.Should().BeEquivalentTo(expectedSecrets);
    }

    [Fact]
    public async Task GetAppSecretsAsync_DevelopmentMissingSettings_Throws()
    {
        using ServiceProvider services = CreateServices(new ConfigurationBuilder().Build(), Environments.Development);

        Func<Task> act = () => services.GetRequiredService<ISecretsProvider>().GetAppSecretsAsync();

        await act.Should().ThrowAsync<Exception>()
            .WithMessage(SecretsConstants.ApplicationSecretsRetrievalErrorMessage);
    }

    [Theory]
    [InlineData(null, SslMode.VerifyFull)]
    [InlineData("true", SslMode.VerifyFull)]
    [InlineData("false", SslMode.Disable)]
    public async Task GetAppSecretsAsync_Production_UsesMountedSecrets(string? verifyTls, SslMode expectedMode)
    {
        DirectoryInfo directory = Directory.CreateTempSubdirectory();
        try
        {
            IConfiguration configuration = CreateValidMockConfiguration();
            configuration["SECRETS_PATH"] = directory.FullName;
            configuration["DB_VERIFY_TLS"] = verifyTls;
            string password = Guid.NewGuid().ToString();
            string key = Guid.NewGuid().ToString("N");
            File.WriteAllText(Path.Combine(directory.FullName, "DB_PASSWD"), password + Environment.NewLine);
            File.WriteAllText(Path.Combine(directory.FullName, "JWT_SECRET_KEY"), key);
            using ServiceProvider services = CreateServices(configuration, Environments.Production);

            AppSecrets result = await services.GetRequiredService<ISecretsProvider>().GetAppSecretsAsync();

            result.DbPasswd.Should().Be(password);
            result.JwtSecretKey.Should().Be(key);
            string connection = await services.GetRequiredService<ISecretsManager>().GetConnectionStringAsync();
            new NpgsqlConnectionStringBuilder(connection).SslMode.Should().Be(expectedMode);
        }
        finally
        {
            directory.Delete(true);
        }
    }

    [Theory]
    [InlineData("DB_PASSWD", null)]
    [InlineData("DB_PASSWD", " ")]
    [InlineData("JWT_SECRET_KEY", null)]
    [InlineData("JWT_SECRET_KEY", " ")]
    [InlineData("JWT_SECRET_KEY", "short")]
    public async Task GetAppSecretsAsync_ProductionInvalidFile_RejectsConfigurationFallback(string name, string? content)
    {
        DirectoryInfo directory = Directory.CreateTempSubdirectory();
        try
        {
            IConfiguration configuration = CreateValidMockConfiguration();
            configuration["SECRETS_PATH"] = directory.FullName;
            string other = name == "DB_PASSWD" ? "JWT_SECRET_KEY" : "DB_PASSWD";
            File.WriteAllText(Path.Combine(directory.FullName, other), Guid.NewGuid().ToString());
            if (content is not null)
            {
                File.WriteAllText(Path.Combine(directory.FullName, name), content);
            }
            using ServiceProvider services = CreateServices(configuration, Environments.Production);

            Func<Task> act = () => services.GetRequiredService<ISecretsProvider>().GetAppSecretsAsync();

            await act.Should().ThrowAsync<InvalidOperationException>().WithMessage($"*{name}*");
        }
        finally
        {
            directory.Delete(true);
        }
    }
}