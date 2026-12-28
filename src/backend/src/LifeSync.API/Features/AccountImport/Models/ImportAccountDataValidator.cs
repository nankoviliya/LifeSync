using FluentValidation;
using LifeSync.API.Shared.Services;

namespace LifeSync.API.Features.AccountImport.Models;

public class ImportAccountDataValidator : AbstractValidator<ImportAccountData>
{
    public ImportAccountDataValidator(TransactionDateValidation dates)
    {
        RuleFor(x => x).Custom((data, context) =>
        {
            DateOnly? today = dates.GetToday(context);
            if (data.ExpenseTransactions?.Any(t => t?.Date > today) == true ||
                data.IncomeTransactions?.Any(t => t?.Date > today) == true)
            {
                context.AddFailure("Date", AccountImportResultMessages.DateInFuture);
            }
        });

        RuleFor(x => x)
            .Must(x => x.ExpenseTransactions is not null || x.IncomeTransactions is not null)
            .WithMessage("At least one transaction list is required.");

        RuleFor(x => x.ProfileData)
            .SetValidator(new ImportAccountProfileValidator()!);

        RuleForEach(x => x.ExpenseTransactions)
            .NotNull()
            .SetValidator(new ImportAccountExpenseTransactionValidator());

        RuleForEach(x => x.IncomeTransactions)
            .NotNull()
            .SetValidator(new ImportAccountIncomeTransactionValidator());
    }
}

public class ImportAccountProfileValidator : AbstractValidator<ImportAccountProfile>
{
    public ImportAccountProfileValidator()
    {
        RuleFor(x => x.BalanceAmount)
            .GreaterThanOrEqualTo(0);

        RuleFor(x => x.BalanceCurrency)
            .NotEmpty()
            .Length(3)
            .When(x => x.BalanceAmount is not null);
    }
}

public class ImportAccountExpenseTransactionValidator : AbstractValidator<ImportAccountExpenseTransaction>
{
    private const int MaxDescriptionLength = 500;
    private const int MinDescriptionLength = 1;

    public ImportAccountExpenseTransactionValidator()
    {
        RuleFor(x => x.Amount)
            .Must(amount => Math.Round(amount, 2) > 0);

        RuleFor(x => x.Currency)
            .NotEmpty()
            .Length(3);

        RuleFor(x => x.Description)
            .NotEmpty()
            .MinimumLength(MinDescriptionLength)
            .MaximumLength(MaxDescriptionLength);

        RuleFor(x => x.ExpenseType)
            .IsInEnum();

        RuleFor(x => x.Date)
            .GreaterThanOrEqualTo(new DateOnly(1900, 1, 1));
    }
}

public class ImportAccountIncomeTransactionValidator : AbstractValidator<ImportAccountIncomeTransaction>
{
    private const int MaxDescriptionLength = 500;
    private const int MinDescriptionLength = 1;

    public ImportAccountIncomeTransactionValidator()
    {
        RuleFor(x => x.Amount)
            .Must(amount => Math.Round(amount, 2) > 0);

        RuleFor(x => x.Currency)
            .NotEmpty()
            .Length(3);

        RuleFor(x => x.Description)
            .NotEmpty()
            .MinimumLength(MinDescriptionLength)
            .MaximumLength(MaxDescriptionLength);

        RuleFor(x => x.Date)
            .GreaterThanOrEqualTo(new DateOnly(1900, 1, 1));
    }
}