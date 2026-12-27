using LifeSync.API.Features.Authentication.Helpers;
using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.Languages;
using LifeSync.API.Persistence;
using LifeSync.API.Shared;
using LifeSync.API.Shared.Services;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Net.Http.Headers;

namespace LifeSync.API.Features.Authentication.Register.Services;

public class RegisterService : BaseService, IRegisterService
{
    private const string DefaultLanguageCode = "en";
    private static readonly string StartingCurrencyCode = CurrencyRegistry.EUR.Code;

    private readonly UserManager<User> _userManager;
    private readonly AuthTokenIssuer _authTokenIssuer;
    private readonly ApplicationDbContext _context;
    private readonly ILogger<RegisterService> _logger;

    public RegisterService(
        UserManager<User> userManager,
        AuthTokenIssuer authTokenIssuer,
        ApplicationDbContext context,
        ILogger<RegisterService> logger)
    {
        _userManager = userManager;
        _authTokenIssuer = authTokenIssuer;
        _context = context;
        _logger = logger;
    }

    public async Task<DataResult<RegisterResponse>> RegisterAsync(
        RegisterRequest request,
        string? acceptLanguage,
        CancellationToken cancellationToken)
    {
        Language language = await FindInitialLanguageAsync(acceptLanguage, cancellationToken);

        User user = User.CreateWithPendingWelcome(
            request.Email.ToRequiredString(),
            request.Email.ToRequiredString(),
            StartingCurrencyCode.ToRequiredString(),
            language.Id.ToRequiredStruct());

        IdentityResult createResult = await _userManager.CreateAsync(user, request.Password);

        if (!createResult.Succeeded)
        {
            string errorDescriptions = string.Join("; ", createResult.Errors.Select(e => e.Description));

            _logger.LogWarning("Registration failed. Errors: {Errors}", errorDescriptions);

            return Failure<RegisterResponse>(createResult.Errors.Select(e => e.Description).ToArray());
        }

        AuthTokens tokens = await _authTokenIssuer.IssueAsync(user, request.DeviceType, cancellationToken);

        RegisterResponse registerResponse = new()
        {
            AccessToken = tokens.AccessToken.Token,
            AccessTokenExpiry = tokens.AccessToken.Expiry,
            RefreshToken = tokens.RefreshToken.Token,
            RefreshTokenExpiry = tokens.RefreshToken.Expiry,
            Message = "Successfully registered"
        };

        return Success(registerResponse);
    }

    private async Task<Language> FindInitialLanguageAsync(
        string? acceptLanguage,
        CancellationToken cancellationToken)
    {
        List<Language> languages = await _context.Languages.AsNoTracking().ToListAsync(cancellationToken);

        StringWithQualityHeaderValue.TryParseList(
            [acceptLanguage ?? string.Empty],
            out IList<StringWithQualityHeaderValue>? browserLanguages);

        return (browserLanguages ?? [])
            .Where(browserLanguage => browserLanguage.Quality != 0)
            .OrderByDescending(browserLanguage => browserLanguage.Quality ?? 1)
            .Select(browserLanguage => browserLanguage.Value.ToString().Split('-')[0])
            .Select(code => languages.Find(language => language.IsCode(code)))
            .FirstOrDefault(language => language is not null)
            ?? languages.Single(language => language.IsCode(DefaultLanguageCode));
    }
}