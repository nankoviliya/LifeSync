using FluentAssertions;
using FluentValidation.Results;
using LifeSync.API.Features.Account.CompleteWelcome.Models;

namespace LifeSync.Tests.Unit.Features.Account.CompleteWelcome.Validators;

public class CompleteWelcomeRequestValidatorTests
{
    private readonly CompleteWelcomeRequestValidator _validator = new();

    [Fact]
    public void Validate_ShouldPass_WhenRequestIsValid()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = "EUR",
            StartingBalance = 500m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }

    [Fact]
    public void Validate_ShouldPass_WhenStartingBalanceIsZero()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = "USD",
            StartingBalance = 0m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }

    [Fact]
    public void Validate_ShouldFail_WhenFirstNameIsEmpty()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = string.Empty,
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = "EUR",
            StartingBalance = 0m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "First name is required.");
    }

    [Fact]
    public void Validate_ShouldFail_WhenFirstNameExceedsMaxLength()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = new string('A', 101),
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = "EUR",
            StartingBalance = 0m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "First name must not exceed 100 characters.");
    }

    [Fact]
    public void Validate_ShouldFail_WhenLastNameIsEmpty()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = string.Empty,
            LanguageId = Guid.NewGuid(),
            Currency = "EUR",
            StartingBalance = 0m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "Last name is required.");
    }

    [Fact]
    public void Validate_ShouldFail_WhenLastNameExceedsMaxLength()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = new string('B', 101),
            LanguageId = Guid.NewGuid(),
            Currency = "EUR",
            StartingBalance = 0m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "Last name must not exceed 100 characters.");
    }

    [Fact]
    public void Validate_ShouldFail_WhenLanguageIdIsEmpty()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.Empty,
            Currency = "EUR",
            StartingBalance = 0m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "Language selection is required.");
    }

    [Theory]
    [InlineData("")]
    [InlineData("EU")]
    [InlineData("EURO")]
    public void Validate_ShouldFail_WhenCurrencyLengthIsInvalid(string currency)
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = currency,
            StartingBalance = 0m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
    }

    [Theory]
    [InlineData("XXX")]
    [InlineData("ABC")]
    public void Validate_ShouldFail_WhenCurrencyIsUnsupported(string currency)
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = currency,
            StartingBalance = 0m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage.Contains("is not supported"));
    }

    [Theory]
    [InlineData("USD")]
    [InlineData("EUR")]
    [InlineData("BGN")]
    [InlineData("UAH")]
    [InlineData("RUB")]
    public void Validate_ShouldPass_WhenCurrencyIsSupported(string currency)
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = currency,
            StartingBalance = 100m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }

    [Fact]
    public void Validate_ShouldFail_WhenStartingBalanceIsNegative()
    {
        CompleteWelcomeRequest request = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = "EUR",
            StartingBalance = -0.01m
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "Starting balance must be non-negative.");
    }
}