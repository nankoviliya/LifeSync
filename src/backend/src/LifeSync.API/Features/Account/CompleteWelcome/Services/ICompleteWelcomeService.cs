using LifeSync.API.Features.Account.CompleteWelcome.Models;
using LifeSync.Common.Required;
using LifeSync.Common.Results;

namespace LifeSync.API.Features.Account.CompleteWelcome.Services;

public interface ICompleteWelcomeService
{
    Task<MessageResult> CompleteWelcomeAsync(
        RequiredString userId,
        CompleteWelcomeRequest request,
        CancellationToken cancellationToken);
}