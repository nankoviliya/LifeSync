using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.RefreshTokens;
using LifeSync.API.Persistence;

namespace LifeSync.API.Features.Authentication.Helpers;

public class AuthTokenIssuer
{
    private readonly JwtTokenGenerator _jwtTokenGenerator;
    private readonly ApplicationDbContext _context;

    public AuthTokenIssuer(
        JwtTokenGenerator jwtTokenGenerator,
        ApplicationDbContext context)
    {
        _jwtTokenGenerator = jwtTokenGenerator;
        _context = context;
    }

    /// <summary>
    /// Issues an access and refresh token pair and stores the hashed refresh token.
    /// Pending changes on the request's context, such as a removed old token, are saved in the same SaveChanges.
    /// </summary>
    public async Task<AuthTokens> IssueAsync(
        User user,
        DeviceType deviceType,
        CancellationToken cancellationToken = default)
    {
        TokenResponse accessToken = await _jwtTokenGenerator.GenerateAccessTokenAsync(user, deviceType);
        TokenResponse refreshToken = JwtTokenGenerator.GenerateRefreshToken(deviceType);

        RefreshToken refreshTokenEntity = RefreshToken.Create(
            user.Id,
            JwtTokenGenerator.HashRefreshToken(refreshToken.Token),
            refreshToken.Expiry,
            deviceType);

        await _context.RefreshTokens.AddAsync(refreshTokenEntity, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        return new AuthTokens { AccessToken = accessToken, RefreshToken = refreshToken };
    }
}
