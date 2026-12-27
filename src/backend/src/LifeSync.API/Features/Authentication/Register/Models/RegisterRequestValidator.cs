using FastEndpoints;
using FluentValidation;

namespace LifeSync.API.Features.Authentication.Register.Models;

public class RegisterRequestValidator : Validator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required.")
            .EmailAddress().WithMessage("A valid email is required.");

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required.");

        RuleFor(x => x.DeviceType)
            .IsInEnum().WithMessage("Invalid device type.");
    }
}