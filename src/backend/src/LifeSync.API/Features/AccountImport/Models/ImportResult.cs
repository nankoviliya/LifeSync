using LifeSync.API.Features.Finances.Shared.Models;
using LifeSync.API.Models.Expenses;

namespace LifeSync.API.Features.AccountImport.Models;

public record ImportResult
{
    public required List<ImportTransaction> NewTransactions { get; init; }

    public required List<ImportTransaction> SkippedTransactions { get; init; }

    public required int CountBefore { get; init; }

    public required int CountAfter { get; init; }

    public required decimal BalanceBefore { get; init; }

    public required decimal BalanceAfter { get; init; }

    public required string Currency { get; init; }
}

public record ImportTransaction
{
    public required TransactionType TransactionType { get; init; }

    public required DateOnly Date { get; init; }

    public required decimal Amount { get; init; }

    public required string Currency { get; init; }

    public required string Description { get; init => field = value.Trim(); }

    public ExpenseType? ExpenseType { get; init; }
}