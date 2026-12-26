using FluentValidation;

namespace LifeSync.API.Shared.Services;

public sealed class TransactionDateValidation(IHttpContextAccessor accessor, TimeProvider clock)
{
    public DateOnly? GetToday<T>(ValidationContext<T> context)
    {
        TimeZoneInfo? zone = TimeZoneInfo.Utc;
        IHeaderDictionary? headers = accessor.HttpContext?.Request.Headers;
        if (headers is not null && headers.TryGetValue("X-Time-Zone", out var value) &&
            (value.Count != 1 || string.IsNullOrWhiteSpace(value[0]) ||
             !TimeZoneInfo.TryFindSystemTimeZoneById(value.ToString(), out zone)))
        {
            context.AddFailure("X-Time-Zone", "Invalid time zone.");
            return null;
        }

        return DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(clock.GetUtcNow(), zone).DateTime);
    }
}