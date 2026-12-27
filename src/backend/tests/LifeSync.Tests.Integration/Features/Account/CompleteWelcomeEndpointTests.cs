using FastEndpoints;
using FluentAssertions;
using LifeSync.API.Features.Account.CompleteWelcome.Models;
using LifeSync.API.Features.Account.GetAccount.Models;
using LifeSync.API.Features.Account.Shared;
using LifeSync.Tests.Integration.Infrastructure;
using System.Net;
using System.Net.Http.Json;

namespace LifeSync.Tests.Integration.Features.Account;

public class CompleteWelcomeEndpointTests : IntegrationTestsBase
{
    public CompleteWelcomeEndpointTests(IntegrationTestsWebAppFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task CompleteWelcome_CompletesOnboardingAndRejectsRepeatCalls()
    {
        await SignInUserWithPendingWelcomeAsync("welcome.flow@example.com");

        GetAccountResponse? beforeWelcome = await HttpClient.GetFromJsonAsync<GetAccountResponse>("/api/account");
        beforeWelcome.Should().NotBeNull();
        beforeWelcome!.HasCompletedWelcome.Should().BeFalse();
        beforeWelcome.BalanceAmount.Should().Be(0);
        beforeWelcome.BalanceCurrency.Should().Be("EUR");

        Guid bulgarianLanguageId = Guid.Parse("A0B10001-1A2B-4C3D-9E10-000000000001");
        CompleteWelcomeRequest welcomeRequest = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = bulgarianLanguageId,
            Currency = "USD",
            StartingBalance = 420.50m
        };

        HttpResponseMessage completeResponse = await HttpClient.PostAsJsonAsync("/api/account/welcome", welcomeRequest);
        completeResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        string message = await completeResponse.Content.ReadAsStringAsync();
        message.Should().Contain(AccountResultMessages.WelcomeCompleted);

        GetAccountResponse? afterWelcome = await HttpClient.GetFromJsonAsync<GetAccountResponse>("/api/account");
        afterWelcome.Should().NotBeNull();
        afterWelcome!.HasCompletedWelcome.Should().BeTrue();
        afterWelcome.FirstName.Should().Be("Elena");
        afterWelcome.LastName.Should().Be("Petrova");
        afterWelcome.Language.Id.Should().Be(bulgarianLanguageId);
        afterWelcome.BalanceAmount.Should().Be(420.50m);
        afterWelcome.BalanceCurrency.Should().Be("USD");

        CompleteWelcomeRequest repeatRequest = welcomeRequest with
        {
            Currency = "EUR",
            StartingBalance = 9999m
        };

        HttpResponseMessage repeatResponse = await HttpClient.PostAsJsonAsync("/api/account/welcome", repeatRequest);
        repeatResponse.StatusCode.Should().Be(HttpStatusCode.Conflict);

        GetAccountResponse? afterRepeat = await HttpClient.GetFromJsonAsync<GetAccountResponse>("/api/account");
        afterRepeat!.BalanceAmount.Should().Be(420.50m);
        afterRepeat.BalanceCurrency.Should().Be("USD");
    }

    [Fact]
    public async Task CompleteWelcome_ReturnsBadRequest_WhenLanguageDoesNotExist()
    {
        await SignInUserWithPendingWelcomeAsync("welcome.badlang@example.com");

        CompleteWelcomeRequest invalidRequest = new()
        {
            FirstName = "Elena",
            LastName = "Petrova",
            LanguageId = Guid.NewGuid(),
            Currency = "EUR",
            StartingBalance = 100m
        };

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("/api/account/welcome", invalidRequest);
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task CompleteWelcome_ReturnsBadRequestWithValidationMessages_WhenRequestIsInvalid()
    {
        await SignInUserWithPendingWelcomeAsync("welcome.invalid@example.com");

        CompleteWelcomeRequest invalidRequest = new()
        {
            FirstName = "",
            LastName = "Petrova",
            LanguageId = DefaultUserAccount.EnglishLanguageId,
            Currency = "XXX",
            StartingBalance = -5m
        };

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("/api/account/welcome", invalidRequest);
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);

        ErrorResponse? errorResponse = await response.Content.ReadFromJsonAsync<ErrorResponse>();
        errorResponse.Should().NotBeNull();
        errorResponse!.Errors.Values.SelectMany(errors => errors).Should().BeEquivalentTo(
            "First name is required.",
            "Currency 'XXX' is not supported. Supported currencies: USD, EUR, BGN, UAH, RUB.",
            "Starting balance must be non-negative.");

        GetAccountResponse? account = await HttpClient.GetFromJsonAsync<GetAccountResponse>("/api/account");
        account!.HasCompletedWelcome.Should().BeFalse();
    }
}