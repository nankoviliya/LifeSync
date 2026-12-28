using System.Runtime.CompilerServices;

namespace LifeSync.Common.Required;

public static class RequiredExtensions
{
    public static RequiredStruct<T> ToRequiredStruct<T>(this T? value,
        [CallerArgumentExpression(nameof(value))]
        string valueParameterName = null!) where T : struct =>
        new(value, valueParameterName);

    public static RequiredStruct<T> ToRequiredStruct<T>(this T value,
        [CallerArgumentExpression(nameof(value))]
        string valueParameterName = null!) where T : struct =>
        new(value, valueParameterName);

    public static RequiredString ToRequiredString(this string? value,
        [CallerArgumentExpression(nameof(value))]
        string valueParameterName = null!) =>
        new(value, valueParameterName);

    public static RequiredReference<T> ToRequiredReference<T>(this T? value,
        [CallerArgumentExpression(nameof(value))]
        string valueParameterName = null!) where T : class =>
        new(value, valueParameterName);
}