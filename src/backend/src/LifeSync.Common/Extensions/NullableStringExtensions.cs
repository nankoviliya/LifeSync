using System.Runtime.CompilerServices;

namespace LifeSync.Common.Extensions;

public static class NullableStringExtensions
{
    public static string MatchNonEmptyElementFound(this string? nullable,
        [CallerArgumentExpression(nameof(nullable))] string valueParameterName = null!)
    {
        Guard.ArgumentNotNullOrEmpty(nullable, valueParameterName);

        return nullable!;
    }
}