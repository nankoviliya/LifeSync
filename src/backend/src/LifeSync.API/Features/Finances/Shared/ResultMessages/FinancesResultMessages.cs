namespace LifeSync.API.Features.Finances.Shared.ResultMessages;

public static class FinancesResultMessages
{
    // Common messages
    public const string UserNotFound = "User not found";
    public const string RequestFailed = "Request failed";
    public const string CurrencyMismatch = "Currency mismatch";
    public const string InsufficientBalance = "Insufficient balance";
    public const string ConcurrencyConflict = "Concurrency conflict";
    public const string InvalidUserId = "Unable to parse user id";
}
