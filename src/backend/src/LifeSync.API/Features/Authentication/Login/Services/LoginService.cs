using LifeSync.API.Features.Authentication.Helpers;
using LifeSync.API.Features.Authentication.Login.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Shared.Services;
using LifeSync.Common.Results;
using Microsoft.AspNetCore.Identity;

namespace LifeSync.API.Features.Authentication.Login.Services;

public class LoginService : BaseService, ILoginService
{
    private readonly UserManager<User> _userManager;
    private readonly AuthTokenIssuer _authTokenIssuer;

    public LoginService(
        UserManager<User> userManager,
        AuthTokenIssuer authTokenIssuer)
    {
        _userManager = userManager;
        _authTokenIssuer = authTokenIssuer;
    }

    public async Task<DataResult<LoginResponse>> LoginAsync(LoginRequest request,
        CancellationToken cancellationToken)
    {
        User? user = await _userManager.FindByEmailAsync(request.Email);

        if (user is null || !await _userManager.CheckPasswordAsync(user, request.Password))
        {
            return Failure<LoginResponse>("Invalid email or password.");
        }

        AuthTokens tokens = await _authTokenIssuer.IssueAsync(user, request.DeviceType, cancellationToken);

        LoginResponse loginResponse = new()
        {
            AccessToken = tokens.AccessToken.Token,
            AccessTokenExpiry = tokens.AccessToken.Expiry,
            RefreshToken = tokens.RefreshToken.Token,
            RefreshTokenExpiry = tokens.RefreshToken.Expiry,
            Message = "Login successful"
        };

        return Success(loginResponse);
    }
}