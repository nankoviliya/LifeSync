using LifeSync.API.Features.Authentication.Helpers;
using LifeSync.API.Features.Authentication.Refresh.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.RefreshTokens;
using LifeSync.API.Persistence;
using LifeSync.API.Shared.Services;
using LifeSync.Common.Results;
using Microsoft.EntityFrameworkCore;

namespace LifeSync.API.Features.Authentication.Refresh.Services;

public sealed class RefreshTokenService : BaseService, IRefreshTokenService
{
    private readonly ApplicationDbContext _context;
    private readonly AuthTokenIssuer _authTokenIssuer;

    public RefreshTokenService(
        ApplicationDbContext context,
        AuthTokenIssuer authTokenIssuer)
    {
        _context = context ?? throw new ArgumentNullException(nameof(context));
        _authTokenIssuer = authTokenIssuer ?? throw new ArgumentNullException(nameof(authTokenIssuer));
    }

    /// <summary>
    /// Validates refresh token from cookie and issues new tokens.
    /// Implements refresh token rotation for security.
    /// </summary>
    public async Task<DataResult<RefreshResponse>> RefreshTokenAsync(HttpRequest request, HttpResponse response)
    {
        string? refreshToken = CookieHelper.GetRefreshTokenFromCookie(request);

        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            CookieHelper.ClearAuthCookies(response);
            return Failure<RefreshResponse>("Refresh token not found.");
        }

        string tokenHash = JwtTokenGenerator.HashRefreshToken(refreshToken);

        RefreshToken? storedToken = await _context.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

        if (storedToken is null)
        {
            CookieHelper.ClearAuthCookies(response);
            return Failure<RefreshResponse>("Invalid refresh token.");
        }

        if (!storedToken.IsValid())
        {
            CookieHelper.ClearAuthCookies(response);
            _context.RefreshTokens.Remove(storedToken);
            await _context.SaveChangesAsync();
            return Failure<RefreshResponse>("Refresh token expired or revoked.");
        }

        User user = storedToken.User;

        // Refresh token rotation: the old token is deleted in the same save that stores the new one
        _context.RefreshTokens.Remove(storedToken);
        AuthTokens tokens = await _authTokenIssuer.IssueAsync(user, storedToken.DeviceType);

        // Set new cookies
        CookieHelper.SetAccessTokenCookie(response, tokens.AccessToken.Token);
        CookieHelper.SetRefreshTokenCookie(response, tokens.RefreshToken.Token);

        RefreshResponse refreshResponse = new()
        {
            AccessToken = tokens.AccessToken.Token,
            AccessTokenExpiry = tokens.AccessToken.Expiry,
            RefreshToken = tokens.RefreshToken.Token,
            RefreshTokenExpiry = tokens.RefreshToken.Expiry,
            Message = "Token refreshed successfully"
        };

        return Success(refreshResponse);
    }
}