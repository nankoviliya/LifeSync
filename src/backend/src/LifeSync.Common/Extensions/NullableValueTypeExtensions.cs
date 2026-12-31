using System.Runtime.CompilerServices;

namespace LifeSync.Common.Extensions;

public static class NullableValueTypeExtensions
{
    public static T MatchElementFound<T>(this T? nullable,
        [CallerArgumentExpression(nameof(nullable))]
        string valueParameterName = null!)
        where T : struct
    {
        Guard.ElementFound(nullable, valueParameterName);

        return nullable!.Value;
    }
}