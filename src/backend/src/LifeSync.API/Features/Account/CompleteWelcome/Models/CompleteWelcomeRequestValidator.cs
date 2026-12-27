using FastEndpoints;
using FluentValidation;
using LifeSync.API.Shared;

namespace LifeSync.API.Features.Account.CompleteWelcome.Models;

public class CompleteWelcomeRequestValidator : Validator<CompleteWelcomeRequest>
{
    public CompleteWelcomeRequestValidator()
    {
        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("First name is required.")
            .MaximumLength(100).WithMessage("First name must not exceed 100 characters.");

        RuleFor(x => x.LastName)
            .NotEmpty().WithMessage("Last name is required.")
            .MaximumLength(100).WithMessage("Last name must not exceed 100 characters.");

        RuleFor(x => x.LanguageId)
            .NotEmpty().WithMessage("Language selection is required.");

        RuleFor(x => x.Currency)
            .NotEmpty().WithMessage("Currency is required.")
            .Length(3).WithMessage("Currency code must be exactly 3 characters.")
            .Must(CurrencyRegistry.IsSupported)
            .WithMessage(x =>
                $"Currency '{x.Currency}' is not supported. Supported currencies: {CurrencyRegistry.GetSupportedCodesString()}.");

        RuleFor(x => x.StartingBalance)
            .GreaterThanOrEqualTo(0).WithMessage("Starting balance must be non-negative.");
    }
}