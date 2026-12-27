namespace LifeSync.API.Features.Authentication.Helpers;

public sealed record AuthTokens
{
    public required TokenResponse AccessToken { get; init; }
    public required TokenResponse RefreshToken { get; init; }
}
