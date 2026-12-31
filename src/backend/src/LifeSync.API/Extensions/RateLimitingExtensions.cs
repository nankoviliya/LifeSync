using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;

namespace LifeSync.API.Extensions;

public static class RateLimitingExtensions
{
    public static IServiceCollection AddRateLimitingPolicies(this IServiceCollection services)
    {
        services.AddRateLimiter(options =>
        {
            // Policy for public anonymous endpoints (translations, frontend settings, etc.)
            options.AddPolicy("PublicApi", httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(GetVisitorAddress(httpContext), _ =>
                    new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = 100,
                        Window = TimeSpan.FromMinutes(1),
                        QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                        QueueLimit = 10
                    }));

            // Strict policy for login
            options.AddPolicy("AuthEndpoints", httpContext =>
                RateLimitPartition.GetSlidingWindowLimiter(GetVisitorAddress(httpContext), _ =>
                    new SlidingWindowRateLimiterOptions
                    {
                        PermitLimit = 5,
                        Window = TimeSpan.FromMinutes(5),
                        SegmentsPerWindow = 5, // 1-minute segments
                        QueueLimit = 0
                    }));

            // Global fallback rate limit
            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    httpContext.User.Identity?.Name ?? GetVisitorAddress(httpContext),
                    partition => new FixedWindowRateLimiterOptions
                    {
                        AutoReplenishment = true,
                        PermitLimit = 200,
                        QueueLimit = 0,
                        Window = TimeSpan.FromMinutes(1)
                    }));

            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
        });

        return services;
    }

    private static string GetVisitorAddress(HttpContext httpContext) =>
        httpContext.Connection.RemoteIpAddress?.ToString() ?? "anonymous";
}