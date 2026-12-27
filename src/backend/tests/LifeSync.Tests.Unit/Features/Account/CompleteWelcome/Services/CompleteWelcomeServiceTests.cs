using FluentAssertions;
using LifeSync.API.Features.Account.CompleteWelcome.Models;
using LifeSync.API.Features.Account.CompleteWelcome.Services;
using LifeSync.API.Features.Account.Shared;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.Languages;
using LifeSync.API.Persistence;
using LifeSync.API.Secrets.Contracts;
using LifeSync.API.Shared;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using LifeSync.Tests.Unit.SharedUtils;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using NSubstitute;
using System.Data.Common;

namespace LifeSync.Tests.Unit.Features.Account.CompleteWelcome.Services;

public class CompleteWelcomeServiceTests : IDisposable
{
    private readonly Guid _englishLanguageId;
    private readonly Guid _bulgarianLanguageId;
    private readonly string _pendingUserId = string.Empty;
    private readonly string _completedUserId = string.Empty;

    private readonly DbConnection _connection;
    private readonly DbContextOptions<ApplicationDbContext> _contextOptions;

    private readonly ILogger<CompleteWelcomeService> _logger;
    private readonly ISecretsManager _secretsManager;

    public CompleteWelcomeServiceTests()
    {
        _logger = Substitute.For<ILogger<CompleteWelcomeService>>();
        _secretsManager = Substitute.For<ISecretsManager>();

        _connection = new SqliteConnection("Filename=:memory:");
        _connection.Open();

        _contextOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlite(_connection)
            .Options;

        using ApplicationDbContext context = CreateContext();
        if (context.Database.EnsureCreated())
        {
            Language englishLanguage = Language.From("English".ToRequiredString(), "en".ToRequiredString());
            Language bulgarianLanguage = Language.From("Bulgarian".ToRequiredString(), "bg".ToRequiredString());

            context.Languages.AddRange(englishLanguage, bulgarianLanguage);

            _englishLanguageId = englishLanguage.Id;
            _bulgarianLanguageId = bulgarianLanguage.Id;

            User pendingUser = User.CreateWithPendingWelcome(
                "pending@example.com".ToRequiredString(),
                "pending@example.com".ToRequiredString(),
                "EUR".ToRequiredString(),
                _englishLanguageId.ToRequiredStruct());

            User completedUser = User.From(
                "existing@example.com".ToRequiredString(),
                "existing@example.com".ToRequiredString(),
                "Existing".ToRequiredString(),
                "User".ToRequiredString(),
                new Money(1500m, "USD").ToRequiredReference(),
                "USD".ToRequiredString(),
                _englishLanguageId.ToRequiredStruct());

            context.Users.AddRange(pendingUser, completedUser);

            _pendingUserId = pendingUser.Id;
            _completedUserId = completedUser.Id;

            context.SaveChanges();
        }
    }

    private ApplicationDbContext CreateContext() => new(_contextOptions, _secretsManager);

    public void Dispose() => _connection.Dispose();

    [Fact]
    public async Task CompleteWelcomeAsync_ShouldPersistAllFieldsAtomically_WhenRequestIsValid()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "  Elena  ",
            LastName = "  Petrova  ",
            LanguageId = _bulgarianLanguageId,
            Currency = "bgn",
            StartingBalance = 1250.75m
        };

        await using ApplicationDbContext serviceContext = CreateContext();
        CompleteWelcomeService sut = new(serviceContext, _logger);

        MessageResult result =
            await sut.CompleteWelcomeAsync(_pendingUserId.ToRequiredString(), request, CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Message.Should().Be(AccountResultMessages.WelcomeCompleted);

        await using ApplicationDbContext verifyContext = CreateContext();
        User? updatedUser = await verifyContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == _pendingUserId);

        updatedUser.Should().NotBeNull();
        updatedUser!.FirstName.Should().Be("Elena");
        updatedUser.LastName.Should().Be("Petrova");
        updatedUser.LanguageId.Should().Be(_bulgarianLanguageId);
        updatedUser.CurrencyPreference.Should().Be("BGN");
        updatedUser.Balance.Amount.Should().Be(1250.75m);
        updatedUser.Balance.CurrencyCode.Should().Be("BGN");
        updatedUser.HasCompletedWelcome.Should().BeTrue();
    }

    [Fact]
    public async Task CompleteWelcomeAsync_ShouldSucceed_WhenStartingBalanceIsZero()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Ivan",
            LastName = "Ivanov",
            LanguageId = _englishLanguageId,
            Currency = "USD",
            StartingBalance = 0m
        };

        await using ApplicationDbContext serviceContext = CreateContext();
        CompleteWelcomeService sut = new(serviceContext, _logger);

        MessageResult result =
            await sut.CompleteWelcomeAsync(_pendingUserId.ToRequiredString(), request, CancellationToken.None);

        result.IsSuccess.Should().BeTrue();

        await using ApplicationDbContext verifyContext = CreateContext();
        User? updatedUser = await verifyContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == _pendingUserId);

        updatedUser.Should().NotBeNull();
        updatedUser!.Balance.Amount.Should().Be(0m);
        updatedUser.Balance.CurrencyCode.Should().Be("USD");
        updatedUser.HasCompletedWelcome.Should().BeTrue();
    }

    [Fact]
    public async Task CompleteWelcomeAsync_ShouldRejectRepeatCall_WithoutOverwritingExistingAccount()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Overwrite",
            LastName = "Attempt",
            LanguageId = _bulgarianLanguageId,
            Currency = "EUR",
            StartingBalance = 9999m
        };

        await using ApplicationDbContext serviceContext = CreateContext();
        CompleteWelcomeService sut = new(serviceContext, _logger);

        MessageResult result =
            await sut.CompleteWelcomeAsync(_completedUserId.ToRequiredString(), request, CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Errors.Should().Contain(AccountResultMessages.WelcomeAlreadyCompleted);

        await using ApplicationDbContext verifyContext = CreateContext();
        User? existingUser = await verifyContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == _completedUserId);

        existingUser.Should().NotBeNull();
        existingUser!.FirstName.Should().Be("Existing");
        existingUser.LastName.Should().Be("User");
        existingUser.LanguageId.Should().Be(_englishLanguageId);
        existingUser.CurrencyPreference.Should().Be("USD");
        existingUser.Balance.Amount.Should().Be(1500m);
        existingUser.Balance.CurrencyCode.Should().Be("USD");
        existingUser.HasCompletedWelcome.Should().BeTrue();
    }

    [Fact]
    public async Task CompleteWelcomeAsync_ShouldReturnFailure_WhenUserNotFound()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = _englishLanguageId,
            Currency = "EUR",
            StartingBalance = 100m
        };

        await using ApplicationDbContext serviceContext = CreateContext();
        CompleteWelcomeService sut = new(serviceContext, _logger);

        MessageResult result = await sut.CompleteWelcomeAsync(
            Guid.NewGuid().ToString().ToRequiredString(),
            request,
            CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Errors.Should().Contain(AccountResultMessages.UserNotFound);
    }

    [Fact]
    public async Task CompleteWelcomeAsync_ShouldReturnFailure_WhenLanguageDoesNotExist()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = "EUR",
            StartingBalance = 100m
        };

        await using ApplicationDbContext serviceContext = CreateContext();
        CompleteWelcomeService sut = new(serviceContext, _logger);

        MessageResult result =
            await sut.CompleteWelcomeAsync(_pendingUserId.ToRequiredString(), request, CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Errors.Should().Contain(AccountResultMessages.LanguageNotFound);

        await using ApplicationDbContext verifyContext = CreateContext();
        User? user = await verifyContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == _pendingUserId);

        user.Should().NotBeNull();
        user!.HasCompletedWelcome.Should().BeFalse();
        user.FirstName.Should().BeEmpty();
    }

    [Fact]
    public async Task CompleteWelcomeAsync_ShouldLogErrorAndNotPersist_WhenSaveChangesFails()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = _bulgarianLanguageId,
            Currency = "BGN",
            StartingBalance = 300m
        };

        await using FailingApplicationDbContext failingContext = new(_contextOptions, _secretsManager);
        failingContext.SetSaveChangesShouldFail(true);

        CompleteWelcomeService sut = new(failingContext, _logger);

        MessageResult result =
            await sut.CompleteWelcomeAsync(_pendingUserId.ToRequiredString(), request, CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Errors.Should().Contain("An error occurred while completing welcome onboarding.");

        _logger.Received(1).Log(
            LogLevel.Error,
            Arg.Any<EventId>(),
            Arg.Any<object>(),
            Arg.Any<Exception>(),
            Arg.Any<Func<object, Exception?, string>>());

        await using ApplicationDbContext verifyContext = CreateContext();
        User? user = await verifyContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == _pendingUserId);
        user!.HasCompletedWelcome.Should().BeFalse();
        user.Balance.Should().Be(Money.Zero("EUR"));
    }
}