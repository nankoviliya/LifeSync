using FastEndpoints;
using LifeSync.API.Features.Authentication.Helpers;
using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.API.Features.Authentication.Register.Services;
using LifeSync.Common.Results;

namespace LifeSync.API.Features.Authentication.Register;

public sealed class RegisterEndpoint : Endpoint<RegisterRequest, RegisterResponse>
{
    private readonly IRegisterService _registerService;

    public RegisterEndpoint(IRegisterService registerService) =>
        _registerService = registerService;

    public override void Configure()
    {
        Post("api/auth/register");
        AllowAnonymous();

        Options(x => x.RequireRateLimiting("PublicApi"));

        Summary(s =>
        {
            s.Summary = "Registers a new user and sets authentication cookies";
            s.Description = "Creates a new user account with email and password, takes the first supported language from Accept-Language, and sets authentication cookies.";
            s.Responses[200] = "Success";
            s.Responses[400] = "Bad Request";
            s.Responses[429] = "Too Many Requests";
        });
    }

    public override async Task HandleAsync(RegisterRequest request, CancellationToken ct)
    {
        DataResult<RegisterResponse> result =
            await _registerService.RegisterAsync(request, HttpContext.Request.Headers.AcceptLanguage, ct);

        if (!result.IsSuccess)
        {
            foreach (string error in result.Errors)
            {
                AddError(error);
            }

            await Send.ErrorsAsync(400, ct);
            return;
        }

        CookieHelper.SetAccessTokenCookie(HttpContext.Response, result.Data.AccessToken);
        CookieHelper.SetRefreshTokenCookie(HttpContext.Response, result.Data.RefreshToken);

        await Send.OkAsync(result.Data, ct);
    }
}