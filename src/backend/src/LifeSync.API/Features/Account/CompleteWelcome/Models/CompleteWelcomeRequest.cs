namespace LifeSync.API.Features.Account.CompleteWelcome.Models;

public record CompleteWelcomeRequest
{
    public required string FirstName { get; init; }

    public required string LastName { get; init; }

    public required Guid LanguageId { get; init; }

    public required string Currency { get; init; }

    public required decimal StartingBalance { get; init; }
}