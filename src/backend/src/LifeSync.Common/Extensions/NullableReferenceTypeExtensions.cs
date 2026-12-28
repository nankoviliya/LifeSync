using System.Runtime.CompilerServices;

namespace LifeSync.Common.Extensions;

public static class NullableReferenceTypeExtensions
{
    public static T MatchElementFound<T>(this T? nullable,
        [CallerArgumentExpression(nameof(nullable))]
        string valueParameterName = null!)
        where T : class
    {
        Guard.ElementFound(nullable, valueParameterName);

        return nullable!;
    }
}