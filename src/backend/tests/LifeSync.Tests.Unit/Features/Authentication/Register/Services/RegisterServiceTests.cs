using FluentAssertions;
using LifeSync.API.Features.Authentication.Helpers;
using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.API.Features.Authentication.Register.Services;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.Languages;
using LifeSync.API.Models.RefreshTokens;
using LifeSync.API.Persistence;
using LifeSync.API.Secrets.Contracts;
using LifeSync.API.Secrets.Models;
using LifeSync.API.Shared;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using NSubstitute;
using System.Data.Common;
using System.IdentityModel.Tokens.Jwt;

namespace LifeSync.Tests.Unit.Features.Authentication.Register.Services;

public class RegisterServiceTests : IDisposable
{
    private readonly Guid _englishLanguageId;
    private readonly DbConnection _connection;
    private readonly DbContextOptions<ApplicationDbContext> _contextOptions;
    private readonly UserManager<User> _userManager;
    private readonly JwtTokenGenerator _jwtTokenGenerator;
    private readonly ISecretsManager _secretsManager;
    private readonly ILogger<RegisterService> _logger;

    public RegisterServiceTests()
    {
        _userManager = Substitute.For<UserManager<User>>(
            Substitute.For<IUserStore<User>>(),
            null, null, null, null, null, null, null, null);

        _secretsManager = Substitute.For<ISecretsManager>();
        JwtSecrets jwtSecrets = JwtSecrets.Create(
            "super_secret_key_1234567890123456",
            "TestIssuer",
            "TestAudience",
            30);
        _secretsManager.GetJwtSecretsAsync().Returns(Task.FromResult(jwtSecrets));

        _jwtTokenGenerator = new JwtTokenGenerator(_secretsManager, new JwtSecurityTokenHandler());
        _logger = Substitute.For<ILogger<RegisterService>>();

        _connection = new SqliteConnection("Filename=:memory:");
        _connection.Open();

        _contextOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlite(_connection)
            .Options;

        using ApplicationDbContext context = CreateContext();
        if (context.Database.EnsureCreated())
        {
            Language englishLanguage = Language.From("English".ToRequiredString(), "en".ToRequiredString());
            context.Languages.Add(englishLanguage);
            _englishLanguageId = englishLanguage.Id;
            context.SaveChanges();
        }
    }

    private ApplicationDbContext CreateContext() => new(_contextOptions, _secretsManager);

    private RegisterService CreateSut(ApplicationDbContext context) =>
        new(_userManager, new AuthTokenIssuer(_jwtTokenGenerator, context), context, _logger);

    public void Dispose() => _connection.Dispose();

    [Fact]
    public async Task RegisterAsync_ShouldReturnTokensAndPersistRefreshToken_WhenRegistrationIsSuccessful()
    {
        RegisterRequest request = new()
        {
            Email = "newuser@example.com",
            Password = "SecurePassword123!"
        };

        await using ApplicationDbContext serviceContext = CreateContext();
        _userManager.CreateAsync(Arg.Any<User>(), request.Password)
            .Returns(async callInfo =>
            {
                User createdUser = callInfo.ArgAt<User>(0);
                await using ApplicationDbContext persistContext = CreateContext();
                persistContext.Users.Add(createdUser);
                await persistContext.SaveChangesAsync();
                return IdentityResult.Success;
            });

        RegisterService sut = CreateSut(serviceContext);

        DataResult<RegisterResponse> result = await sut.RegisterAsync(request, null, CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Data.Message.Should().Be("Successfully registered");
        result.Data.AccessToken.Should().NotBeNullOrWhiteSpace();
        result.Data.AccessTokenExpiry.Should().BeAfter(DateTime.UtcNow);
        result.Data.RefreshToken.Should().NotBeNullOrWhiteSpace();
        result.Data.RefreshTokenExpiry.Should().BeAfter(DateTime.UtcNow);

        await using ApplicationDbContext verifyContext = CreateContext();
        User? savedUser = await verifyContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == request.Email);
        savedUser.Should().NotBeNull();
        savedUser!.HasCompletedWelcome.Should().BeFalse();

        RefreshToken? storedToken = await verifyContext.RefreshTokens.AsNoTracking()
            .FirstOrDefaultAsync(rt => rt.UserId == savedUser.Id);
        storedToken.Should().NotBeNull();
        storedToken!.DeviceType.Should().Be(DeviceType.Web);
        storedToken.IsRevoked.Should().BeFalse();
    }

    [Fact]
    public async Task RegisterAsync_ShouldCreateUserWithDefaultsAndPendingWelcome()
    {
        RegisterRequest request = new()
        {
            Email = "test@example.com",
            Password = "SecurePassword123!"
        };

        User? capturedUser = null;

        await using ApplicationDbContext serviceContext = CreateContext();
        _userManager.CreateAsync(Arg.Any<User>(), request.Password)
            .Returns(async callInfo =>
            {
                capturedUser = callInfo.ArgAt<User>(0);
                await using ApplicationDbContext persistContext = CreateContext();
                persistContext.Users.Add(capturedUser);
                await persistContext.SaveChangesAsync();
                return IdentityResult.Success;
            });

        RegisterService sut = CreateSut(serviceContext);

        await sut.RegisterAsync(request, null, CancellationToken.None);

        await _userManager.Received(1).CreateAsync(Arg.Any<User>(), request.Password);

        capturedUser.Should().NotBeNull();
        capturedUser!.Email.Should().Be(request.Email);
        capturedUser.UserName.Should().Be(request.Email);
        capturedUser.FirstName.Should().BeEmpty();
        capturedUser.LastName.Should().BeEmpty();
        capturedUser.Balance.Should().Be(Money.Zero("EUR"));
        capturedUser.CurrencyPreference.Should().Be("EUR");
        capturedUser.LanguageId.Should().Be(_englishLanguageId);
        capturedUser.HasCompletedWelcome.Should().BeFalse();
    }

    [Theory]
    [InlineData("uk-UA,uk;q=0.9,en-US;q=0.8", "uk")]
    [InlineData("en;q=0.5,uk;q=0.9", "uk")]
    [InlineData("de-DE,de;q=0.9,uk;q=0.8", "uk")]
    [InlineData("uk;q=0,de", "en")]
    [InlineData("de-DE,*;q=0.5", "en")]
    [InlineData("not a language;;", "en")]
    [InlineData("", "en")]
    [InlineData(null, "en")]
    public async Task RegisterAsync_ShouldStartWithFirstSupportedBrowserLanguage(
        string? acceptLanguage,
        string expectedCode)
    {
        await using ApplicationDbContext context = CreateContext();
        context.Languages.Add(Language.From("Ukrainian".ToRequiredString(), "uk".ToRequiredString()));
        await context.SaveChangesAsync();
        Guid expectedLanguageId = (await context.Languages.SingleAsync(l => l.Code == expectedCode)).Id;

        RegisterRequest request = new() { Email = "test@example.com", Password = "SecurePassword123!" };
        _userManager.CreateAsync(Arg.Any<User>(), request.Password)
            .Returns(IdentityResult.Failed());

        await CreateSut(context).RegisterAsync(request, acceptLanguage, CancellationToken.None);

        await _userManager.Received(1).CreateAsync(
            Arg.Is<User>(u => u.LanguageId == expectedLanguageId),
            request.Password);
    }

    [Fact]
    public async Task RegisterAsync_ShouldReturnFailure_WhenUserCreationFails()
    {
        RegisterRequest request = new()
        {
            Email = "existing@example.com",
            Password = "Password123!"
        };

        IdentityError[] errors =
        [
            new IdentityError { Code = "DuplicateEmail", Description = "Email is already taken." }
        ];

        _userManager.CreateAsync(Arg.Any<User>(), request.Password)
            .Returns(Task.FromResult(IdentityResult.Failed(errors)));

        await using ApplicationDbContext serviceContext = CreateContext();
        RegisterService sut = CreateSut(serviceContext);

        DataResult<RegisterResponse> result = await sut.RegisterAsync(request, null, CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Errors.Should().Contain("Email is already taken.");

        await using ApplicationDbContext verifyContext = CreateContext();
        (await verifyContext.RefreshTokens.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task RegisterAsync_ShouldReturnAllErrors_WhenMultipleErrorsOccur()
    {
        RegisterRequest request = new()
        {
            Email = "invalid@example.com",
            Password = "weak"
        };

        IdentityError[] errors =
        [
            new IdentityError { Code = "PasswordTooShort", Description = "Password must be at least 6 characters." },
            new IdentityError { Code = "PasswordRequiresNonAlphanumeric", Description = "Password must contain a special character." }
        ];

        _userManager.CreateAsync(Arg.Any<User>(), request.Password)
            .Returns(Task.FromResult(IdentityResult.Failed(errors)));

        await using ApplicationDbContext serviceContext = CreateContext();
        RegisterService sut = CreateSut(serviceContext);

        DataResult<RegisterResponse> result = await sut.RegisterAsync(request, null, CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Errors.Should().HaveCount(2);
        result.Errors.Should().Contain("Password must be at least 6 characters.");
        result.Errors.Should().Contain("Password must contain a special character.");
    }

    [Fact]
    public async Task RegisterAsync_ShouldLogWarning_WhenRegistrationFails()
    {
        RegisterRequest request = new()
        {
            Email = "fail@example.com",
            Password = "Password123!"
        };

        IdentityError[] errors =
        [
            new IdentityError { Code = "Error1", Description = "Error description 1" },
            new IdentityError { Code = "Error2", Description = "Error description 2" }
        ];

        _userManager.CreateAsync(Arg.Any<User>(), request.Password)
            .Returns(Task.FromResult(IdentityResult.Failed(errors)));

        await using ApplicationDbContext serviceContext = CreateContext();
        RegisterService sut = CreateSut(serviceContext);

        await sut.RegisterAsync(request, null, CancellationToken.None);

        _logger.Received(1).Log(
            LogLevel.Warning,
            Arg.Any<EventId>(),
            Arg.Is<object>(o => o.ToString()!.Contains("Registration failed")),
            null,
            Arg.Any<Func<object, Exception?, string>>());
    }
}