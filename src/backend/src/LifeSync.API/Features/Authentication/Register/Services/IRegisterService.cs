using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.Common.Results;

namespace LifeSync.API.Features.Authentication.Register.Services;

public interface IRegisterService
{
    Task<DataResult<RegisterResponse>> RegisterAsync(
        RegisterRequest request,
        string? acceptLanguage,
        CancellationToken cancellationToken);
}