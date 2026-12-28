using FluentAssertions;
using LifeSync.Tests.Integration.Infrastructure;
using System.Net;

namespace LifeSync.Tests.Integration.Features.Health;

public class HealthEndpointTests : IntegrationTestsBase
{
    private readonly IntegrationTestsWebAppFactory _factory;

    public HealthEndpointTests(IntegrationTestsWebAppFactory factory) : base(factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Get_OnlyReadyBecomesUnhealthy_WhenDatabaseStops()
    {
        (await GetStatusCodeAsync("/health/live")).Should().Be(HttpStatusCode.OK);
        (await GetStatusCodeAsync("/health/ready")).Should().Be(HttpStatusCode.OK);

        await _factory.StopDatabaseAsync();

        (await GetStatusCodeAsync("/health/live")).Should().Be(HttpStatusCode.OK);
        (await GetStatusCodeAsync("/health/ready")).Should().Be(HttpStatusCode.ServiceUnavailable);
    }

    private async Task<HttpStatusCode> GetStatusCodeAsync(string path)
    {
        using HttpResponseMessage response = await HttpClient.GetAsync(path);
        return response.StatusCode;
    }
}
