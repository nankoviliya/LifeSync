using FluentAssertions;
using FluentValidation;
using LifeSync.API.Features.AccountImport;
using LifeSync.API.Features.AccountImport.DataReaders;
using LifeSync.API.Features.AccountImport.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.Incomes;
using LifeSync.API.Models.Languages;
using LifeSync.API.Persistence;
using LifeSync.API.Shared;
using LifeSync.API.Shared.Services;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using LifeSync.Tests.Unit.SharedUtils;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using NSubstitute;
using System.Data.Common;
using System.Text.Json;

namespace LifeSync.Tests.Unit.Features.AccountImport;

public class AccountImportServiceTests
{
    private readonly Guid _testLanguageId;
    private readonly string _testUserId;

    private readonly DbConnection _connection;
    private readonly DbContextOptions<ApplicationDbContext> _contextOptions;

    private readonly IAccountDataReader _dataReader;
    private readonly ILogger<AccountImportService> _logger;

    public AccountImportServiceTests()
    {
        _logger = Substitute.For<ILogger<AccountImportService>>();
        _dataReader = Substitute.For<IAccountDataReader>();

        _connection = new SqliteConnection("Filename=:memory:");
        _connection.Open();

        _contextOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlite(_connection)
            .Options;

        using ApplicationDbContext context = new(_contextOptions);
        if (context.Database.EnsureCreated())
        {
            Language language = Language.From("English".ToRequiredString(), "en".ToRequiredString());

            context.Add(language);

            _testLanguageId = language.Id;

            User user = User.From(
                "user123@gmail.com".ToRequiredString(),
                "user123@gmail.com".ToRequiredString(),
                "F".ToRequiredString(),
                "L".ToRequiredString(),
                new Money(200, "BGN").ToRequiredReference(),
                "BGN".ToRequiredString(),
                _testLanguageId.ToRequiredStruct()
            );

            context.Add(user);

            _testUserId = user.Id.ToRequiredString();

            context.SaveChanges();
        }
    }

    private ApplicationDbContext CreateContext() => new(_contextOptions);
    private IValidator<ImportAccountData> CreateValidator() =>
        new ImportAccountDataValidator(new TransactionDateValidation(new HttpContextAccessor(), TimeProvider.System));

    public void Dispose() => _connection.Dispose();

    private (AccountImportRequest request, ImportAccountData testData) CreateValidTestData()
    {
        ImportAccountData testData = ImportData.GetData();

        string json = JsonSerializer.Serialize(testData);
        IFormFile file = ImportData.CreateSubstituteFormFile("test.json", json);

        AccountImportRequest request = new() { Format = AccountImportFileFormat.Json, File = file };

        return (request, testData);
    }

    private async Task<DataResult<ImportResult>> ConfirmJsonAsync(string json)
    {
        AccountImportRequest request = new()
        {
            Format = AccountImportFileFormat.Json,
            File = ImportData.CreateSubstituteFormFile("test.json", json)
        };
        await using ApplicationDbContext context = CreateContext();
        AccountImportService sut = new(context, [new JsonAccountDataReader()], CreateValidator(), _logger);

        return await sut.ConfirmAsync(_testUserId.ToRequiredString(), request, CancellationToken.None);
    }

    private async Task AssertNothingChangedAsync()
    {
        await using ApplicationDbContext context = CreateContext();
        (await context.Users.SingleAsync()).Balance.Amount.Should().Be(200);
        (await context.ExpenseTransactions.AnyAsync()).Should().BeFalse();
        (await context.IncomeTransactions.AnyAsync()).Should().BeFalse();
    }

    [Fact]
    public async Task PreviewAsync_ShouldCompareWithoutSaving_WhenAccountHasOneOfTheTransactions()
    {
        (AccountImportRequest request, ImportAccountData testData) = CreateValidTestData();
        ImportAccountIncomeTransaction income = testData.IncomeTransactions!.Single();
        await using ApplicationDbContext context = CreateContext();
        context.Add(IncomeTransaction.From(
            new Money(income.Amount, income.Currency).ToRequiredReference(),
            income.Date.ToRequiredStruct(),
            income.Description.ToRequiredString(),
            _testUserId.ToRequiredString()));
        await context.SaveChangesAsync();
        AccountImportService sut = new(context, [new JsonAccountDataReader()], CreateValidator(), _logger);

        DataResult<ImportResult> result =
            await sut.PreviewAsync(_testUserId.ToRequiredString(), request, CancellationToken.None);

        result.Data.NewTransactions.Should().ContainSingle().Which.Description.Should().Be("Test Expense");
        result.Data.SkippedTransactions.Should().ContainSingle().Which.Description.Should().Be("Test Income");
        result.Data.Should().BeEquivalentTo(new
        {
            CountBefore = 1,
            CountAfter = 2,
            BalanceBefore = 200m,
            BalanceAfter = 1000.50m,
            Currency = "BGN"
        });

        await using ApplicationDbContext assertContext = CreateContext();
        (await assertContext.Users.SingleAsync()).Balance.Amount.Should().Be(200);
        (await assertContext.ExpenseTransactions.AnyAsync()).Should().BeFalse();
        (await assertContext.IncomeTransactions.CountAsync()).Should().Be(1);
    }

    [Theory]
    [InlineData("America/New_York", AccountImportResultMessages.DateInFuture)]
    [InlineData("Invalid/Zone", AccountImportResultMessages.FileInvalid)]
    [InlineData("", AccountImportResultMessages.FileInvalid)]
    [InlineData(null, AccountImportResultMessages.DateInFuture)]
    public async Task ConfirmAsync_ShouldValidateTodayForEachRequest(string? rejectedZone, string reason)
    {
        (AccountImportRequest request, ImportAccountData data) = CreateValidTestData();
        DateOnly date = new(2025, 12, 21);
        data.ExpenseTransactions![0] = data.ExpenseTransactions[0] with { Date = date };
        data.IncomeTransactions![0] = data.IncomeTransactions[0] with { Date = date };
        _dataReader.Format.Returns(request.Format);
        _dataReader.ReadAsync(request.File, Arg.Any<CancellationToken>()).Returns(data);

        TimeProvider clock = Substitute.For<TimeProvider>();
        clock.GetUtcNow().Returns(new DateTimeOffset(2025, 12, 20, 23, 30, 0, TimeSpan.Zero));
        IHttpContextAccessor accessor = Substitute.For<IHttpContextAccessor>();
        DefaultHttpContext http = new();
        accessor.HttpContext.Returns(http);
        if (rejectedZone is not null)
        {
            http.Request.Headers["X-Time-Zone"] = rejectedZone;
        }

        await using ApplicationDbContext context = CreateContext();
        ImportAccountDataValidator validator = new(new TransactionDateValidation(accessor, clock));
        AccountImportService service = new(context, [_dataReader], validator, _logger);
        DataResult<ImportResult> rejected = await service.ConfirmAsync(_testUserId.ToRequiredString(), request, CancellationToken.None);

        rejected.Errors.Should().Equal(reason);
        await AssertNothingChangedAsync();

        http.Request.Headers["X-Time-Zone"] = "Europe/Sofia";
        DataResult<ImportResult> accepted = await service.ConfirmAsync(_testUserId.ToRequiredString(), request, CancellationToken.None);
        accepted.IsSuccess.Should().BeTrue();
    }

    [Fact]
    public async Task ConfirmAsync_ShouldAddTransactionsAndTakeBalanceFromFile_WhenAccountIsEmpty()
    {
        (AccountImportRequest request, ImportAccountData testData) = CreateValidTestData();

        AccountImportService accountImportService = new(CreateContext(), [_dataReader], CreateValidator(), _logger);

        _dataReader.Format.Returns(AccountImportFileFormat.Json);
        _dataReader.ReadAsync(request.File, Arg.Any<CancellationToken>()).Returns(testData);

        DataResult<ImportResult> result =
            await accountImportService.ConfirmAsync(
                _testUserId.ToRequiredString(),
                request,
                CancellationToken.None);

        result.Data.NewTransactions.Should().HaveCount(2);
        result.Data.SkippedTransactions.Should().BeEmpty();
        result.Data.Should().BeEquivalentTo(new
        {
            CountBefore = 0,
            CountAfter = 2,
            BalanceBefore = 200m,
            BalanceAfter = 1000.50m,
            Currency = "BGN"
        });

        await using ApplicationDbContext assertContext = CreateContext();
        User updatedUser = await assertContext.Users.SingleAsync();
        updatedUser.Balance.Should().Be(new Money(1000.50m, "BGN"));
        updatedUser.GetFullName().Should().Be("F L");
        updatedUser.LanguageId.Should().Be(_testLanguageId);

        (await assertContext.ExpenseTransactions.CountAsync()).Should().Be(1);
        (await assertContext.IncomeTransactions.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task ConfirmAsync_ShouldKeepBalance_WhenFileHasOnlyOneTransactionList()
    {
        DataResult<ImportResult> result = await ConfirmJsonAsync(
            """{"IncomeTransactions":[{"Amount":50,"Currency":"bgn","Description":"Salary","Date":"2025-01-15"}]}""");

        result.Data.NewTransactions.Should().ContainSingle();
        result.Data.BalanceAfter.Should().Be(200);

        await using ApplicationDbContext assertContext = CreateContext();
        (await assertContext.Users.SingleAsync()).Balance.Amount.Should().Be(200);
        (await assertContext.IncomeTransactions.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task ConfirmAsync_ShouldChangeNothing_WhenSameFileIsImportedAgain()
    {
        string json = JsonSerializer.Serialize(ImportData.GetData());
        await ConfirmJsonAsync(json);
        await using (ApplicationDbContext context = CreateContext())
        {
            (await context.Users.SingleAsync()).Deposit(new Money(25, "BGN"));
            await context.SaveChangesAsync();
        }

        DataResult<ImportResult> result = await ConfirmJsonAsync(json);

        result.Data.NewTransactions.Should().BeEmpty();
        result.Data.SkippedTransactions.Should().HaveCount(2);
        result.Data.CountAfter.Should().Be(2);
        result.Data.BalanceAfter.Should().Be(1025.50m);

        await using ApplicationDbContext assertContext = CreateContext();
        (await assertContext.Users.SingleAsync()).Balance.Amount.Should().Be(1025.50m);
        (await assertContext.ExpenseTransactions.CountAsync()).Should().Be(1);
        (await assertContext.IncomeTransactions.CountAsync()).Should().Be(1);
    }

    [Theory]
    [InlineData("EUR", "BGN")]
    [InlineData("BGN", "EUR")]
    public async Task ConfirmAsync_ShouldRefuseWholeFile_WhenOneCurrencyIsDifferent(
        string balanceCurrency,
        string incomeCurrency)
    {
        ImportAccountData data = ImportData.GetData();
        data = data with { ProfileData = data.ProfileData! with { BalanceCurrency = balanceCurrency } };
        data.IncomeTransactions![0] = data.IncomeTransactions[0] with { Currency = incomeCurrency };

        DataResult<ImportResult> result = await ConfirmJsonAsync(JsonSerializer.Serialize(data));

        result.Errors.Should().Equal(AccountImportResultMessages.AnotherCurrency);
        await AssertNothingChangedAsync();
    }

    [Theory]
    [InlineData("{ invalid json }")]
    [InlineData("{}")]
    [InlineData("""{"ProfileData":{"BalanceAmount":10},"IncomeTransactions":[]}""")]
    [InlineData("""{"IncomeTransactions":[null]}""")]
    [InlineData("""{"ExpenseTransactions":[null]}""")]
    [InlineData("""{"IncomeTransactions":[{"Amount":0.004,"Currency":"BGN","Description":"Salary","Date":"2025-01-15"}]}""")]
    [InlineData("""{"IncomeTransactions":[{"Amount":50,"Currency":"BGN","Description":"Salary","Date":"1899-12-31"}]}""")]
    [InlineData("""{"ExpenseTransactions":[{"Amount":0.004,"Currency":"BGN","Description":"Tea","ExpenseType":"Needs","Date":"2025-01-15"}]}""")]
    [InlineData("""{"ExpenseTransactions":[{"Amount":50,"Currency":"BGN","Description":"Tea","ExpenseType":"Needs","Date":"1899-12-31"}]}""")]
    public async Task ConfirmAsync_ShouldRefuseWholeFile_WhenFileIsInvalid(string json)
    {
        DataResult<ImportResult> result = await ConfirmJsonAsync(json);

        result.Errors.Should().Equal(AccountImportResultMessages.FileInvalid);
        await AssertNothingChangedAsync();
    }

    [Fact]
    public async Task ConfirmAsync_ShouldReturnFailure_WhenFormatIsUnsupported()
    {
        (AccountImportRequest request, _) = CreateValidTestData();

        AccountImportService sut = new(CreateContext(), [], CreateValidator(), _logger);

        DataResult<ImportResult> result =
            await sut.ConfirmAsync(_testUserId.ToRequiredString(), request, CancellationToken.None);

        result.Errors.Should().Equal(AccountImportResultMessages.FileInvalid);
    }

    [Fact]
    public async Task ConfirmAsync_ShouldReturnFailure_WhenUserIsNotFound()
    {
        (AccountImportRequest request, ImportAccountData testData) = CreateValidTestData();

        _dataReader.Format.Returns(AccountImportFileFormat.Json);
        _dataReader.ReadAsync(request.File, Arg.Any<CancellationToken>()).Returns(testData);

        string nonExistentUserId = Guid.NewGuid().ToString();

        AccountImportService sut = new(CreateContext(), [_dataReader], CreateValidator(), _logger);

        DataResult<ImportResult> result =
            await sut.ConfirmAsync(nonExistentUserId.ToRequiredString(), request, CancellationToken.None);

        result.Errors.Should().Equal(AccountImportResultMessages.ImportFailed);
    }

    [Fact]
    public async Task ConfirmAsync_ShouldReturnFailureAndRollback_WhenDbUpdateFails()
    {
        (AccountImportRequest request, ImportAccountData testData) = CreateValidTestData();

        _dataReader.Format.Returns(AccountImportFileFormat.Json);
        _dataReader.ReadAsync(request.File, Arg.Any<CancellationToken>()).Returns(testData);

        FailingApplicationDbContext dbContext = new(_contextOptions);
        dbContext.SetSaveChangesShouldFail(true);

        AccountImportService sut = new(dbContext, [_dataReader], CreateValidator(), _logger);

        DataResult<ImportResult> result =
            await sut.ConfirmAsync(_testUserId.ToRequiredString(), request, CancellationToken.None);

        result.Errors.Should().Equal(AccountImportResultMessages.ImportFailed);
        _logger.Received(1).LogError(Arg.Any<DbUpdateException>(), "Transaction failed");

        await AssertNothingChangedAsync();
    }
}