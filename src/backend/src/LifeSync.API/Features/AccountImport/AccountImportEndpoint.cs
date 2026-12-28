using FastEndpoints;
using LifeSync.API.Features.AccountImport.Models;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using System.Security.Claims;

namespace LifeSync.API.Features.AccountImport;

public enum AccountImportFileFormat
{
    Json = 1
}

public record AccountImportRequest
{
    public AccountImportFileFormat Format { get; init; }

    public IFormFile File { get; init; } = default!;
}

public sealed class AccountImportEndpoint : Endpoint<AccountImportRequest, ImportResult>
{
    private readonly IAccountImportService _accountImportService;

    public AccountImportEndpoint(IAccountImportService accountImportService) =>
        _accountImportService = accountImportService;

    public override void Configure()
    {
        Post("api/accountImport");
        AllowFormData();

        Summary(s =>
        {
            s.Summary = "Imports account data from a file";
            s.Description = "Adds the transactions the account does not have yet and takes the balance from the file. " +
                            "Returns the new and the skipped transactions, and the count and balance before and after.";
            s.Responses[200] = "Success";
            s.Responses[400] = "Bad Request";
            s.Responses[401] = "Unauthorized";
        });
    }

    public override async Task HandleAsync(AccountImportRequest request, CancellationToken ct)
    {
        RequiredString userId = User.FindFirstValue(ClaimTypes.NameIdentifier).ToRequiredString();

        DataResult<ImportResult> result = await _accountImportService.ConfirmAsync(userId, request, ct);

        if (!result.IsSuccess)
        {
            foreach (string error in result.Errors)
            {
                AddError(error);
            }

            await Send.ErrorsAsync(400, ct);
        }
        else
        {
            await Send.OkAsync(result.Data, ct);
        }
    }
}