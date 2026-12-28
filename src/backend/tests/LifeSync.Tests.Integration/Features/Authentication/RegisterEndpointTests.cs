using FastEndpoints;
using FluentAssertions;
using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Shared;
using LifeSync.Tests.Integration.Infrastructure;
using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Net.Http.Json;

namespace LifeSync.Tests.Integration.Features.Authentication;

public class RegisterEndpointTests : IntegrationTestsBase
{
    public RegisterEndpointTests(IntegrationTestsWebAppFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task Register_CreatesPendingWelcomeUserAndIssuesAuthCookies_WhenRequestIsValid()
    {
        RegisterRequest request = new()
        {
            Email = "john.doe@gmail.com",
            Password = "Test!Pa$$Wor1d"
        };

        HttpClient.DefaultRequestHeaders.AcceptLanguage.ParseAdd("uk-UA,uk;q=0.9,en;q=0.8");

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("/api/auth/register", request);

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        RegisterResponse? registerResponse = await response.Content.ReadFromJsonAsync<RegisterResponse>();
        registerResponse.Should().NotBeNull();
        registerResponse!.AccessToken.Should().NotBeNullOrWhiteSpace();
        registerResponse.RefreshToken.Should().NotBeNullOrWhiteSpace();
        registerResponse.AccessTokenExpiry.Should().BeAfter(DateTime.UtcNow);
        registerResponse.RefreshTokenExpiry.Should().BeAfter(DateTime.UtcNow);

        response.Headers.TryGetValues("Set-Cookie", out IEnumerable<string>? setCookieValues).Should().BeTrue();
        List<string> cookies = setCookieValues!.ToList();
        cookies.Should().Contain(c => c.StartsWith("access_token=", StringComparison.Ordinal) && c.Contains("httponly", StringComparison.OrdinalIgnoreCase));
        cookies.Should().Contain(c => c.StartsWith("refresh_token=", StringComparison.Ordinal) && c.Contains("httponly", StringComparison.OrdinalIgnoreCase));

        User? user = await DbContext.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Email == request.Email);

        user.Should().NotBeNull();
        user!.FirstName.Should().BeEmpty();
        user.LastName.Should().BeEmpty();
        user.Email.Should().Be(request.Email);
        user.Balance.Should().Be(Money.Zero("EUR"));
        user.CurrencyPreference.Should().Be("EUR");
        user.LanguageId.Should().Be(Guid.Parse("A0B10003-1A2B-4C3D-9E10-000000000003"));
        user.HasCompletedWelcome.Should().BeFalse();
    }

    [Fact]
    public async Task Register_CreatesUser_WhenEmailIsAsLongAsItsColumn()
    {
        RegisterRequest request = new()
        {
            Email = "o'brien@example.com".PadLeft(320, 'a'),
            Password = "Test!Pa$$Wor1d"
        };

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("/api/auth/register", request);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        User user = await DbContext.Users.AsNoTracking().SingleAsync(x => x.Email == request.Email);
        user.UserName.Should().Be(request.Email);
    }

    [Fact]
    public async Task Register_ReturnsBadRequest_WhenUserWithSameEmailAlreadyExists()
    {
        RegisterRequest request = new()
        {
            Email = "john.doe2@gmail.com",
            Password = "Test!Pa$$Wor1d"
        };

        HttpResponseMessage firstUserCreateResponse = await HttpClient.PostAsJsonAsync("/api/auth/register", request);

        firstUserCreateResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        HttpResponseMessage secondUserCreateResponse = await HttpClient.PostAsJsonAsync("/api/auth/register", request);

        secondUserCreateResponse.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        secondUserCreateResponse.Headers.Contains("Set-Cookie").Should().BeFalse();

        ErrorResponse? errorResponse = await secondUserCreateResponse.Content.ReadFromJsonAsync<ErrorResponse>();

        errorResponse.Should().NotBeNull();
        errorResponse!.Errors.Should().ContainKey("generalErrors");
        errorResponse.Errors["generalErrors"].Should().Contain($"Username '{request.Email}' is already taken.");
    }

    [Fact]
    public async Task Register_ReturnsBadRequestWithValidationMessages_WhenRequestIsInvalid()
    {
        RegisterRequest request = new() { Email = "not-an-email", Password = "" };

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("/api/auth/register", request);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        ErrorResponse? errorResponse = await response.Content.ReadFromJsonAsync<ErrorResponse>();
        errorResponse!.Errors.Values.SelectMany(errors => errors).Should().BeEquivalentTo(
            "A valid email is required.",
            "Password is required.");
    }
}