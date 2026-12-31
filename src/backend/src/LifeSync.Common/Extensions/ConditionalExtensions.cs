namespace LifeSync.Common.Extensions;

public static class ConditionalExtensions
{
    public static void Then(this bool condition, Action run)
    {
        if (condition)
        {
            run();
        }
    }
}