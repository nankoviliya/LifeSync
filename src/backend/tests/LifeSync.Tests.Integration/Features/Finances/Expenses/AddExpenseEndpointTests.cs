using FluentAssertions;
using LifeSync.API.Features.Authentication.Login.Models;
using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.API.Features.Finances.Expenses.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.Expenses;
using LifeSync.Tests.Integration.Infrastructure;
using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace LifeSync.Tests.Integration.Features.Finances.Expenses;

public class AddExpenseEndpointTests : IntegrationTestsBase
{
    public AddExpenseEndpointTests(IntegrationTestsWebAppFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task Add_ShouldRejectFutureDateWithoutChangingBalance_WhenTodayDiffersAcrossTimeZones()
    {
        RegisterRequest account = DefaultUserAccount.RegisterUserRequest with { Email = "dates@example.com" };
        await HttpClient.InsertDefaultUserAsync(account);
        LoginResponse login = await LoginUserAsync(account.Email, account.Password);
        decimal balance = DefaultUserAccount.CompleteWelcomeRequest.StartingBalance;
        DateTime localNow = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(DateTime.UtcNow, "Pacific/Kiritimati");
        AddExpenseRequest request = FinanceTestsHelper.DefaultAddExpenseRequest with { Date = DateOnly.FromDateTime(localNow) };

        HttpClient.DefaultRequestHeaders.Add("X-Time-Zone", "Pacific/Pago_Pago");
        using HttpResponseMessage rejected = await HttpClient.AddExpenseTransaction(request, login.AccessToken);

        rejected.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await DbContext.Users.AsNoTracking().SingleAsync(x => x.Email == account.Email)).Balance.Amount.Should().Be(balance);

        HttpClient.DefaultRequestHeaders.Remove("X-Time-Zone");
        HttpClient.DefaultRequestHeaders.Add("X-Time-Zone", "Pacific/Kiritimati");
        using HttpResponseMessage accepted = await HttpClient.AddExpenseTransaction(request, login.AccessToken);
        accepted.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Add_AddsANewExpense_WhenRequestIsValid()
    {
        RegisterRequest registerUserRequest = DefaultUserAccount.RegisterUserRequest;

        LoginResponse loginResponse = await LoginUserAsync(registerUserRequest.Email, registerUserRequest.Password);

        HttpClient.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", loginResponse.AccessToken);

        AddExpenseRequest request = new()
        {
            Amount = 500,
            Currency = "BGN",
            Date = DateOnly.FromDateTime(DateTime.UtcNow),
            Description = "Groceries - Store Name",
            ExpenseType = ExpenseType.Needs
        };

        HttpResponseMessage addExpenseResponse =
            await HttpClient.PostAsJsonAsync($"/api/finances/transactions/expense", request);

        addExpenseResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        AddExpenseResponse? responseData = await addExpenseResponse.Content.ReadFromJsonAsync<AddExpenseResponse>();

        responseData.Should().NotBeNull();
        responseData.TransactionId.Should().NotBeEmpty();

        ExpenseTransaction? transaction =
            await DbContext.ExpenseTransactions.AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == responseData.TransactionId);

        transaction.Should().NotBeNull();
        transaction.Amount.Amount.Should().Be(request.Amount);
        transaction.Amount.CurrencyCode.Should().Be(request.Currency);
        transaction.Date.Should().Be(request.Date);
        transaction.Description.Should().Be(request.Description);
        transaction.ExpenseType.Should().Be(request.ExpenseType);
    }

    [Fact]
    public async Task Add_UpdatesUserBalance_WhenRequestIsValid()
    {
        RegisterRequest registerUserRequest = DefaultUserAccount.RegisterUserRequest;

        User? userBeforeUpdate = await DbContext.Users.AsNoTracking()
            .FirstOrDefaultAsync(x => x.Email == registerUserRequest.Email);

        LoginResponse loginResponse = await LoginUserAsync(registerUserRequest.Email, registerUserRequest.Password);

        HttpClient.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", loginResponse.AccessToken);

        AddExpenseRequest request = new()
        {
            Amount = 500,
            Currency = "BGN",
            Date = DateOnly.FromDateTime(DateTime.UtcNow),
            Description = "Groceries - Store Name",
            ExpenseType = ExpenseType.Needs
        };

        HttpResponseMessage addExpenseResponse =
            await HttpClient.PostAsJsonAsync($"/api/finances/transactions/expense", request);

        addExpenseResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        User? updatedUser = await DbContext.Users.AsNoTracking()
            .FirstOrDefaultAsync(x => x.Email == registerUserRequest.Email);

        updatedUser.Should().NotBeNull();
        // TODO: this part works currently but the entire logic of balance
        // should be re-thinked, because there might be situations when user 
        // creates an expense transaction which is not with the same currency 
        // as his balance, so the conversion should implemented
        updatedUser.Balance.Amount.Should().Be(userBeforeUpdate.Balance.Amount - request.Amount);
    }
}