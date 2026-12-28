using LifeSync.API.Models.Expenses;

namespace LifeSync.API.Features.AccountImport.Models;

public record ImportAccountData
{
    public ImportAccountProfile? ProfileData { get; init; }

    public List<ImportAccountExpenseTransaction>? ExpenseTransactions { get; init; }

    public List<ImportAccountIncomeTransaction>? IncomeTransactions { get; init; }
}

public record ImportAccountProfile
{
    public decimal? BalanceAmount { get; init; }

    public string? BalanceCurrency { get; init; }
}

public record ImportAccountExpenseTransaction
{
    public required decimal Amount { get; init; }

    public required string Currency { get; init; }

    public required string Description { get; init; }

    public required ExpenseType ExpenseType { get; init; }

    public required DateOnly Date { get; init; }
}

public record ImportAccountIncomeTransaction
{
    public required decimal Amount { get; init; }

    public required string Currency { get; init; }

    public required string Description { get; init; }

    public required DateOnly Date { get; init; }
}