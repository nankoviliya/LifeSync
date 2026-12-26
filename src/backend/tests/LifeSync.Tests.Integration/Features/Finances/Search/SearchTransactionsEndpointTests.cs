using FluentAssertions;
using LifeSync.API.Features.Authentication.Login.Models;
using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.API.Features.Finances.Search.Models;
using LifeSync.API.Features.Finances.Shared.Models;
using LifeSync.Tests.Integration.Infrastructure;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace LifeSync.Tests.Integration.Features.Finances.Search;

public class SearchTransactionsEndpointTests : IntegrationTestsBase
{
    public SearchTransactionsEndpointTests(IntegrationTestsWebAppFactory factory) : base(factory)
    {
    }

    protected override async Task OnInitializeAsync()
    {
        RegisterRequest registerUserRequest = DefaultUserAccount.RegisterUserRequest;

        LoginResponse loginResponse = await LoginUserAsync(registerUserRequest.Email, registerUserRequest.Password);

        await HttpClient.AddExpenseTransaction(
            FinanceTestsHelper.DefaultAddExpenseRequest with { Date = new DateOnly(2025, 9, 1) }, loginResponse.AccessToken);
        await HttpClient.AddIncomeTransaction(
            FinanceTestsHelper.DefaultAddIncomeRequest with { Date = new DateOnly(2025, 9, 30) }, loginResponse.AccessToken);
        await HttpClient.AddIncomeTransaction(
            FinanceTestsHelper.DefaultAddIncomeRequest with { Date = new DateOnly(2025, 10, 1) }, loginResponse.AccessToken);
    }

    [Fact]
    public async Task Search_ShouldIncludeBothBoundaries_WhenFilteringByDateRange()
    {
        RegisterRequest registerUserRequest = DefaultUserAccount.RegisterUserRequest;

        LoginResponse loginResponse = await LoginUserAsync(registerUserRequest.Email, registerUserRequest.Password);

        HttpClient.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", loginResponse.AccessToken);

        SearchTransactionsRequest request = new()
        {
            StartDate = new DateOnly(2025, 9, 1),
            EndDate = new DateOnly(2025, 9, 30),
            Filters = new SearchTransactionsFilters { TransactionTypes = [TransactionType.Expense, TransactionType.Income] }
        };

        string queryString = TestFilterBuilder.Build(request);
        HttpResponseMessage searchTransactionsResponse =
            await HttpClient.GetAsync($"/api/finances/transactions{queryString}");

        searchTransactionsResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        SearchTransactionsResponse? responseData =
            await searchTransactionsResponse.Content.ReadFromJsonAsync<SearchTransactionsResponse>(
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true,
                    Converters = { new JsonStringEnumConverter() }
                });

        responseData.Should().NotBeNull();
        responseData.TransactionsCount.Should().Be(2);
        responseData.Transactions.Select(t => t.Date).Should().Equal(new DateOnly(2025, 9, 30), new DateOnly(2025, 9, 1));
        responseData.ExpenseSummary.TotalSpent.Should().Be(500);
        responseData.IncomeSummary.TotalIncome.Should().Be(500);
    }
}