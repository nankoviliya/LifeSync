using FastEndpoints;
using FluentValidation;
using LifeSync.API.Models.ApplicationUser;

namespace LifeSync.API.Features.Authentication.Register.Models;

public class RegisterRequestValidator : Validator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required.")
            .Must(User.IsValidEmail).WithMessage("A valid email is required.")
            .MaximumLength(User.MaxEmailLength)
            .WithMessage($"Email must not exceed {User.MaxEmailLength} characters.");

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required.");

        RuleFor(x => x.DeviceType)
            .IsInEnum().WithMessage("Invalid device type.");
    }
}