using FluentAssertions;
using LifeSync.API.Features.FrontendSettings.Models;
using LifeSync.Tests.Integration.Infrastructure;
using System.Net;
using System.Net.Http.Json;

namespace LifeSync.Tests.Integration.Features.FrontendSettings;

public class GetFrontendSettingsEndpointTests : IntegrationTestsBase
{
    public GetFrontendSettingsEndpointTests(IntegrationTestsWebAppFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task Get_ReturnsFrontendSettings_WhenSettingsExist()
    {
        HttpResponseMessage response = await HttpClient.GetAsync($"/api/frontendSettings");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        FrontendSettingsResponse? settings =
            await response.Content.ReadFromJsonAsync<FrontendSettingsResponse>();

        settings.Should().NotBeNull();
        settings.CurrencyOptions.Should().NotBeEmpty();
        settings.LanguageOptions.Should().BeEquivalentTo(new[]
        {
            new { Code = "bg", Id = new Guid("A0B10001-1A2B-4C3D-9E10-000000000001") },
            new { Code = "en", Id = new Guid("A0B10002-1A2B-4C3D-9E10-000000000002") },
            new { Code = "uk", Id = new Guid("A0B10003-1A2B-4C3D-9E10-000000000003") },
            new { Code = "ru", Id = new Guid("A0B10004-1A2B-4C3D-9E10-000000000004") }
        });
    }
}