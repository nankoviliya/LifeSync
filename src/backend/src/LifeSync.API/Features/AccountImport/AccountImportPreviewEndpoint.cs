using FastEndpoints;
using LifeSync.API.Features.AccountImport.Models;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using System.Security.Claims;

namespace LifeSync.API.Features.AccountImport;

public sealed class AccountImportPreviewEndpoint : Endpoint<AccountImportRequest, ImportResult>
{
    private readonly IAccountImportService _accountImportService;

    public AccountImportPreviewEndpoint(IAccountImportService accountImportService) =>
        _accountImportService = accountImportService;

    public override void Configure()
    {
        Post("api/accountImport/preview");
        AllowFormData();

        Summary(s =>
        {
            s.Summary = "Previews an account data import";
            s.Description = "Compares the file with the account and saves nothing. " +
                            "Returns what an import of the same file would return.";
            s.Responses[200] = "Success";
            s.Responses[400] = "Bad Request";
            s.Responses[401] = "Unauthorized";
        });
    }

    public override async Task HandleAsync(AccountImportRequest request, CancellationToken ct)
    {
        RequiredString userId = User.FindFirstValue(ClaimTypes.NameIdentifier).ToRequiredString();

        DataResult<ImportResult> result = await _accountImportService.PreviewAsync(userId, request, ct);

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