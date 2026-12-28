using FluentAssertions;
using FluentValidation.Results;
using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.API.Models.RefreshTokens;

namespace LifeSync.Tests.Unit.Features.Authentication.Register.Validators;

public class RegisterRequestValidatorTests
{
    private readonly RegisterRequestValidator _validator = new();

    [Fact]
    public void Validate_ShouldPass_WhenRequestIsValid()
    {
        RegisterRequest request = new()
        {
            Email = "john.doe@example.com",
            Password = "SecurePassword123!"
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }

    [Fact]
    public void Validate_ShouldFail_WhenEmailIsEmpty()
    {
        RegisterRequest request = new()
        {
            Email = string.Empty,
            Password = "Password123!"
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "Email is required.");
    }

    [Theory]
    [InlineData("notanemail")]
    [InlineData("@example.com")]
    [InlineData("user@")]
    [InlineData("user@domain")]
    [InlineData("first last@example.com")]
    public void Validate_ShouldFail_WhenEmailIsInvalid(string email)
    {
        RegisterRequest request = new()
        {
            Email = email,
            Password = "Password123!"
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "A valid email is required.");
    }

    [Theory]
    [InlineData("user@domain.com")]
    [InlineData("test.user@example.co.uk")]
    [InlineData("admin@subdomain.example.com")]
    public void Validate_ShouldPass_WhenEmailIsValid(string email)
    {
        RegisterRequest request = new()
        {
            Email = email,
            Password = "Password123!"
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeTrue();
    }

    [Theory]
    [InlineData(320, true)]
    [InlineData(321, false)]
    public void Validate_ShouldLimitEmailToItsColumn(int length, bool isValid)
    {
        RegisterRequest request = new()
        {
            Email = "@example.com".PadLeft(length, 'a'),
            Password = "Password123!"
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().Be(isValid);
        result.Errors.Select(e => e.ErrorMessage).Should().BeEquivalentTo(
            isValid ? [] : new[] { "Email must not exceed 320 characters." });
    }

    [Fact]
    public void Validate_ShouldFail_WhenPasswordIsEmpty()
    {
        RegisterRequest request = new()
        {
            Email = "test@example.com",
            Password = string.Empty
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "Password is required.");
    }

    [Fact]
    public void Validate_ShouldFail_WhenDeviceTypeIsInvalid()
    {
        RegisterRequest request = new()
        {
            Email = "test@example.com",
            Password = "Password123!",
            DeviceType = (DeviceType)999
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.ErrorMessage == "Invalid device type.");
    }

    [Fact]
    public void Validate_ShouldReturnMultipleErrors_WhenMultipleFieldsAreInvalid()
    {
        RegisterRequest request = new()
        {
            Email = "invalid-email",
            Password = string.Empty
        };

        ValidationResult result = _validator.Validate(request);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().HaveCountGreaterThanOrEqualTo(2);
    }
}