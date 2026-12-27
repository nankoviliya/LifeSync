using LifeSync.API.Models.RefreshTokens;

namespace LifeSync.API.Features.Authentication.Register.Models;

public record RegisterRequest
{
    public required string Email { get; init; }

    public required string Password { get; init; }

    public DeviceType DeviceType { get; init; } = DeviceType.Web;
}