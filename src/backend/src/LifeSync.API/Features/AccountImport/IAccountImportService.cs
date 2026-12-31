using FluentValidation;
using FluentValidation.Results;
using LifeSync.API.Features.AccountImport.DataReaders;
using LifeSync.API.Features.AccountImport.Models;
using LifeSync.API.Features.Finances.Shared.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.Expenses;
using LifeSync.API.Models.Incomes;
using LifeSync.API.Persistence;
using LifeSync.API.Shared;
using LifeSync.API.Shared.Services;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace LifeSync.API.Features.AccountImport;

public interface IAccountImportService
{
    Task<DataResult<ImportResult>> PreviewAsync(
        RequiredString userId,
        AccountImportRequest request,
        CancellationToken ct);

    Task<DataResult<ImportResult>> ConfirmAsync(
        RequiredString userId,
        AccountImportRequest request,
        CancellationToken ct);
}

public class AccountImportService : BaseService, IAccountImportService
{
    private readonly ApplicationDbContext _databaseContext;
    private readonly IEnumerable<IAccountDataReader> _dataReaders;
    private readonly IValidator<ImportAccountData> _validator;
    private readonly ILogger<AccountImportService> _logger;

    public AccountImportService(
        ApplicationDbContext databaseContext,
        IEnumerable<IAccountDataReader> dataReaders,
        IValidator<ImportAccountData> validator,
        ILogger<AccountImportService> logger)
    {
        _databaseContext = databaseContext;
        _dataReaders = dataReaders;
        _validator = validator;
        _logger = logger;
    }

    public Task<DataResult<ImportResult>> PreviewAsync(
        RequiredString userId,
        AccountImportRequest request,
        CancellationToken ct) => ProcessFileAsync(userId, request, CompareAsync, ct);

    public Task<DataResult<ImportResult>> ConfirmAsync(
        RequiredString userId,
        AccountImportRequest request,
        CancellationToken ct) => ProcessFileAsync(userId, request, CompareAndSaveInTransactionAsync, ct);

    private async Task<DataResult<ImportResult>> ProcessFileAsync(
        RequiredString userId,
        AccountImportRequest request,
        Func<RequiredString, ImportAccountData, CancellationToken, Task<DataResult<ImportResult>>> processAsync,
        CancellationToken ct)
    {
        using IDisposable? logScope = _logger.BeginScope("UserId:{UserId}, Format:{Format}", userId, request.Format);

        IAccountDataReader? dataReader = _dataReaders.SingleOrDefault(i => i.Format == request.Format);
        if (dataReader is null)
        {
            _logger.LogWarning("Unsupported format: {Format}", request.Format);
            return Failure<ImportResult>(AccountImportResultMessages.FileInvalid);
        }

        ImportAccountData? data = await dataReader.ReadAsync(request.File, ct);
        if (data is null)
        {
            _logger.LogWarning("Cannot read data from file");
            return Failure<ImportResult>(AccountImportResultMessages.FileInvalid);
        }

        ValidationResult validationResult = await _validator.ValidateAsync(data, ct);
        if (!validationResult.IsValid)
        {
            string errors = string.Join(", ", validationResult.Errors.Select(e => e.ErrorMessage));
            _logger.LogWarning("Invalid import data: {Errors}", errors);
            return Failure<ImportResult>(
                validationResult.Errors.All(e => e.ErrorMessage == AccountImportResultMessages.DateInFuture)
                    ? AccountImportResultMessages.DateInFuture
                    : AccountImportResultMessages.FileInvalid);
        }

        try
        {
            return await processAsync(userId, data, ct);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Transaction failed");
            return Failure<ImportResult>(AccountImportResultMessages.ImportFailed);
        }
    }

    private Task<DataResult<ImportResult>> CompareAndSaveInTransactionAsync(
        RequiredString userId,
        ImportAccountData data,
        CancellationToken ct) =>
        _databaseContext.ExecuteInTransactionAsync(
            IsolationLevel.Serializable, () => CompareAndSaveAsync(userId, data, ct), ct);

    private async Task<DataResult<ImportResult>> CompareAndSaveAsync(
        RequiredString userId,
        ImportAccountData data,
        CancellationToken ct)
    {
        DataResult<ImportResult> result = await CompareAsync(userId, data, ct);
        if (!result.IsSuccess || result.Data.NewTransactions.Count == 0)
        {
            return result;
        }

        if (data.ProfileData?.BalanceAmount is not null)
        {
            User user = await _databaseContext.Users.SingleAsync(u => u.Id == userId.Value, ct);
            user.UpdateBalance(new Money(result.Data.BalanceAfter, result.Data.Currency));
        }

        AddTransactions(result.Data.NewTransactions, userId);

        await _databaseContext.SaveChangesAsync(ct);

        return result;
    }

    private async Task<DataResult<ImportResult>> CompareAsync(
        RequiredString userId,
        ImportAccountData data,
        CancellationToken ct)
    {
        User? user = await _databaseContext.Users.FirstOrDefaultAsync(u => u.Id == userId.Value, ct);
        if (user is null)
        {
            _logger.LogWarning("User not found, User Id: {UserId}", userId);
            return Failure<ImportResult>(AccountImportResultMessages.ImportFailed);
        }

        string currency = user.CurrencyPreference;
        if (HasAnotherCurrency(data, currency))
        {
            _logger.LogWarning("Import data has another currency than {Currency}", currency);
            return Failure<ImportResult>(AccountImportResultMessages.AnotherCurrency);
        }

        List<ImportTransaction> existing = await GetExistingTransactionsAsync(userId, ct);
        (List<ImportTransaction> newTransactions, List<ImportTransaction> skippedTransactions) =
            TransactionComparison.Split(existing, GetIncomingTransactions(data, currency));

        decimal balanceBefore = user.Balance.Amount;

        return Success(new ImportResult
        {
            NewTransactions = newTransactions,
            SkippedTransactions = skippedTransactions,
            CountBefore = existing.Count,
            CountAfter = existing.Count + newTransactions.Count,
            BalanceBefore = balanceBefore,
            BalanceAfter = newTransactions.Count > 0 && data.ProfileData?.BalanceAmount is decimal balance
                ? new Money(balance, currency).Amount
                : balanceBefore,
            Currency = currency
        });
    }

    private static bool HasAnotherCurrency(ImportAccountData data, string currency)
    {
        IEnumerable<string?> currencies =
        [
            data.ProfileData?.BalanceAmount is null ? currency : data.ProfileData.BalanceCurrency,
            .. (data.ExpenseTransactions ?? []).Select(e => e.Currency),
            .. (data.IncomeTransactions ?? []).Select(i => i.Currency)
        ];

        return currencies.Any(c => !string.Equals(c, currency, StringComparison.OrdinalIgnoreCase));
    }

    private static IEnumerable<ImportTransaction> GetIncomingTransactions(ImportAccountData data, string currency) =>
    [
        .. (data.ExpenseTransactions ?? []).Select(e => new ImportTransaction
        {
            TransactionType = TransactionType.Expense,
            Date = e.Date,
            Amount = new Money(e.Amount, currency).Amount,
            Currency = currency,
            Description = e.Description,
            ExpenseType = e.ExpenseType
        }),
        .. (data.IncomeTransactions ?? []).Select(i => new ImportTransaction
        {
            TransactionType = TransactionType.Income,
            Date = i.Date,
            Amount = new Money(i.Amount, currency).Amount,
            Currency = currency,
            Description = i.Description
        })
    ];

    private async Task<List<ImportTransaction>> GetExistingTransactionsAsync(
        RequiredString userId,
        CancellationToken ct)
    {
        List<ImportTransaction> expenses = await _databaseContext.ExpenseTransactions
            .Where(e => e.UserId == userId.Value)
            .Select(e => new ImportTransaction
            {
                TransactionType = TransactionType.Expense,
                Date = e.Date,
                Amount = e.Amount.Amount,
                Currency = e.Amount.CurrencyCode,
                Description = e.Description,
                ExpenseType = e.ExpenseType
            })
            .ToListAsync(ct);

        List<ImportTransaction> incomes = await _databaseContext.IncomeTransactions
            .Where(i => i.UserId == userId.Value)
            .Select(i => new ImportTransaction
            {
                TransactionType = TransactionType.Income,
                Date = i.Date,
                Amount = i.Amount.Amount,
                Currency = i.Amount.CurrencyCode,
                Description = i.Description
            })
            .ToListAsync(ct);

        return [.. expenses, .. incomes];
    }

    private void AddTransactions(List<ImportTransaction> transactions, RequiredString userId)
    {
        foreach (ImportTransaction transaction in transactions)
        {
            RequiredReference<Money> amount =
                new Money(transaction.Amount, transaction.Currency).ToRequiredReference();

            if (transaction.ExpenseType is ExpenseType expenseType)
            {
                _databaseContext.Add(ExpenseTransaction.From(
                    amount,
                    transaction.Date.ToRequiredStruct(),
                    transaction.Description.ToRequiredString(),
                    expenseType,
                    userId));
            }
            else
            {
                _databaseContext.Add(IncomeTransaction.From(
                    amount,
                    transaction.Date.ToRequiredStruct(),
                    transaction.Description.ToRequiredString(),
                    userId));
            }
        }
    }
}