using FastEndpoints;
using FluentValidation;
using LifeSync.API.Features.Finances.Expenses.Models;
using LifeSync.API.Shared.Services;

namespace LifeSync.API.Features.Finances.Expenses.Validators;

public class AddExpenseRequestValidator : Validator<AddExpenseRequest>
{
    public AddExpenseRequestValidator(TransactionDateValidation dates)
    {
        RuleFor(x => x.Amount)
            .GreaterThan(0)
            .WithMessage("Expense amount must be greater than zero.");

        RuleFor(x => x.Currency)
            .NotEmpty()
            .WithMessage("Currency is required.")
            .Length(3)
            .WithMessage("Currency code must be exactly 3 characters.");

        RuleFor(x => x.Date)
            .NotEmpty()
            .WithMessage("Date is required.")
            .Custom((date, context) =>
            {
                if (date > dates.GetToday(context))
                {
                    context.AddFailure("Expense date cannot be in the future.");
                }
            });

        RuleFor(x => x.Description)
            .NotEmpty()
            .WithMessage("Description is required.")
            .MaximumLength(500)
            .WithMessage("Description must be 500 characters or less.");

        RuleFor(x => x.ExpenseType)
            .IsInEnum()
            .WithMessage("Expense type is not valid.");
    }
}