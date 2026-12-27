namespace LifeSync.API.Features.Authentication.Register.Models;

public sealed record RegisterResponse
{
    public required string AccessToken { get; init; }
    public required DateTime AccessTokenExpiry { get; init; }
    public required string RefreshToken { get; init; }
    public required DateTime RefreshTokenExpiry { get; init; }
    public required string Message { get; init; }
}