using FluentAssertions;
using LifeSync.Tests.Integration.Infrastructure;
using System.Net;

namespace LifeSync.Tests.Integration.Features.Authentication;

public class RefreshEndpointTests : IntegrationTestsBase
{
    public RefreshEndpointTests(IntegrationTestsWebAppFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task Refresh_DoesNotUseTheLoginLimit_WhenVisitorIsSignedOut()
    {
        for (int attempt = 0; attempt < 6; attempt++)
        {
            using HttpResponseMessage response = await HttpClient.PostAsync("/api/auth/refresh", null);

            response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        }
    }
}
