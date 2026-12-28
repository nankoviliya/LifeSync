using FluentAssertions;
using LifeSync.API.Features.AccountImport;
using LifeSync.API.Features.AccountImport.Models;
using LifeSync.API.Features.Finances.Shared.Models;
using LifeSync.API.Models.Expenses;

namespace LifeSync.Tests.Unit.Features.AccountImport;

public class TransactionComparisonTests
{
    private static readonly ImportTransaction Coffee = new()
    {
        TransactionType = TransactionType.Expense,
        Date = new DateOnly(2026, 4, 22),
        Amount = 3.00m,
        Currency = "EUR",
        Description = "Coffee",
        ExpenseType = ExpenseType.Wants
    };

    public static TheoryData<ImportTransaction> DifferentTransactions =>
    [
        Coffee with { TransactionType = TransactionType.Income },
        Coffee with { Date = new DateOnly(2026, 4, 23) },
        Coffee with { Amount = 3.01m },
        Coffee with { Currency = "BGN" },
        Coffee with { Description = "Tea" },
        Coffee with { ExpenseType = ExpenseType.Needs }
    ];

    [Fact]
    public void Split_ShouldKeepBothEqualTransactions_WhenAccountIsEmpty()
    {
        (List<ImportTransaction> added, List<ImportTransaction> skipped) =
            TransactionComparison.Split([], [Coffee, Coffee]);

        added.Should().Equal(Coffee, Coffee);
        skipped.Should().BeEmpty();
    }

    [Fact]
    public void Split_ShouldSkipOnlyOne_WhenAccountHasOneOfTwoEqualTransactions()
    {
        (List<ImportTransaction> added, List<ImportTransaction> skipped) =
            TransactionComparison.Split([Coffee], [Coffee, Coffee]);

        added.Should().Equal(Coffee);
        skipped.Should().Equal(Coffee);
    }

    [Theory]
    [MemberData(nameof(DifferentTransactions))]
    public void Split_ShouldKeepTransaction_WhenOneFieldIsDifferent(ImportTransaction incoming)
    {
        (List<ImportTransaction> added, List<ImportTransaction> skipped) =
            TransactionComparison.Split([Coffee], [incoming]);

        added.Should().Equal(incoming);
        skipped.Should().BeEmpty();
    }

    [Fact]
    public void Split_ShouldSkipTransaction_WhenOnlySpacesAroundDescriptionAreDifferent()
    {
        (List<ImportTransaction> added, List<ImportTransaction> skipped) =
            TransactionComparison.Split([Coffee], [Coffee with { Description = " Coffee " }]);

        added.Should().BeEmpty();
        skipped.Should().Equal(Coffee);
    }
}