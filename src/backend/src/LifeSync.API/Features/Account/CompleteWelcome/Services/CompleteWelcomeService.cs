using LifeSync.API.Features.Account.CompleteWelcome.Models;
using LifeSync.API.Features.Account.Shared;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Persistence;
using LifeSync.API.Shared.Services;
using LifeSync.Common.Required;
using LifeSync.Common.Results;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace LifeSync.API.Features.Account.CompleteWelcome.Services;

public class CompleteWelcomeService : BaseService, ICompleteWelcomeService
{
    private readonly ApplicationDbContext _databaseContext;
    private readonly ILogger<CompleteWelcomeService> _logger;

    public CompleteWelcomeService(
        ApplicationDbContext databaseContext,
        ILogger<CompleteWelcomeService> logger)
    {
        _databaseContext = databaseContext;
        _logger = logger;
    }

    public async Task<MessageResult> CompleteWelcomeAsync(
        RequiredString userId,
        CompleteWelcomeRequest request,
        CancellationToken cancellationToken)
    {
        await using IDbContextTransaction dbTransaction =
            await _databaseContext.Database.BeginTransactionAsync(cancellationToken);

        await _databaseContext.LockUserAsync(userId, cancellationToken);

        User? user = await _databaseContext.Users
            .FirstOrDefaultAsync(u => u.Id == userId.Value, cancellationToken);

        if (user is null)
        {
            _logger.LogWarning("User not found for userId: {UserId}", userId.Value);

            return FailureMessage(AccountResultMessages.UserNotFound);
        }

        if (user.HasCompletedWelcome)
        {
            _logger.LogWarning("Welcome already completed for userId: {UserId}", userId.Value);

            return FailureMessage(AccountResultMessages.WelcomeAlreadyCompleted);
        }

        bool languageExists = await _databaseContext.Languages
            .AnyAsync(l => l.Id == request.LanguageId, cancellationToken);

        if (!languageExists)
        {
            _logger.LogWarning(
                "Language not found for languageId: {LanguageId}, userId: {UserId}",
                request.LanguageId,
                userId.Value);

            return FailureMessage(AccountResultMessages.LanguageNotFound);
        }

        user.CompleteWelcome(
            request.FirstName.ToRequiredString(),
            request.LastName.ToRequiredString(),
            request.LanguageId.ToRequiredStruct(),
            request.Currency.ToRequiredString(),
            request.StartingBalance);

        try
        {
            await _databaseContext.SaveChangesAsync(cancellationToken);
            await dbTransaction.CommitAsync(cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error completing welcome onboarding for userId: {UserId}", userId.Value);

            return FailureMessage("An error occurred while completing welcome onboarding.");
        }

        return SuccessMessage(AccountResultMessages.WelcomeCompleted);
    }
}