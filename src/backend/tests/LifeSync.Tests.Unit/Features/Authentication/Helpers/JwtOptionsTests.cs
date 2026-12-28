using FluentAssertions;
using LifeSync.API.Extensions;
using LifeSync.API.Features.Authentication.Helpers;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace LifeSync.Tests.Unit.Features.Authentication.Helpers;

public class JwtOptionsTests
{
    [Fact]
    public void Validate_ShouldPass_WhenSigningKeyHasMinimumLength()
    {
        Action act = () => Validate(new string('k', 32));

        act.Should().NotThrow();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("                                ")]
    [InlineData("short-signing-key-31-characters")]
    public void Validate_ShouldNameTheSettingWithoutItsValue_WhenSigningKeyIsInvalid(string? signingKey)
    {
        Action act = () => Validate(signingKey);

        string message = act.Should().Throw<OptionsValidationException>().Which.Message;

        message.Should().Contain(nameof(JwtOptions.SigningKey));
        message.Should().NotContain("short-signing-key");
    }

    private static void Validate(string? signingKey)
    {
        IConfiguration configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:SigningKey"] = signingKey,
                ["Jwt:Issuer"] = "TestIssuer",
                ["Jwt:Audience"] = "TestAudience"
            })
            .Build();

        using ServiceProvider provider = new ServiceCollection()
            .AddSingleton(configuration)
            .AddJwtAuthentication()
            .BuildServiceProvider();

        provider.GetRequiredService<IStartupValidator>().Validate();
    }
}