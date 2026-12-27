using FastEndpoints;
using LifeSync.API.Features.Account.CompleteWelcome.Models;
using LifeSync.API.Features.Account.CompleteWelcome.Services;
using LifeSync.API.Features.Account.Shared;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using System.Security.Claims;

namespace LifeSync.API.Features.Account.CompleteWelcome;

public sealed class CompleteWelcomeEndpoint : Endpoint<CompleteWelcomeRequest, string>
{
    private readonly ICompleteWelcomeService _completeWelcomeService;

    public CompleteWelcomeEndpoint(ICompleteWelcomeService completeWelcomeService) =>
        _completeWelcomeService = completeWelcomeService;

    public override void Configure()
    {
        Post("api/account/welcome");

        Summary(s =>
        {
            s.Summary = "Completes first-use welcome onboarding";
            s.Description =
                "Atomically saves first name, last name, language, currency, and starting balance and marks welcome onboarding as completed.";
            s.Responses[200] = "Success";
            s.Responses[400] = "Bad Request";
            s.Responses[401] = "Unauthorized";
            s.Responses[409] = "Conflict";
        });
    }

    public override async Task HandleAsync(CompleteWelcomeRequest request, CancellationToken ct)
    {
        RequiredString userId = User.FindFirstValue(ClaimTypes.NameIdentifier).ToRequiredString();

        MessageResult result =
            await _completeWelcomeService.CompleteWelcomeAsync(userId, request, ct);

        if (!result.IsSuccess)
        {
            foreach (string error in result.Errors)
            {
                AddError(error);
            }

            int statusCode = result.Errors.Contains(AccountResultMessages.WelcomeAlreadyCompleted)
                ? StatusCodes.Status409Conflict
                : StatusCodes.Status400BadRequest;

            await Send.ErrorsAsync(statusCode, ct);
            return;
        }

        await Send.OkAsync(result.Message, ct);
    }
}