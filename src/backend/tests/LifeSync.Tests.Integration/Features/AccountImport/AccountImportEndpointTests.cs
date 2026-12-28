using FluentAssertions;
using LifeSync.API.Features.AccountImport;
using LifeSync.API.Features.AccountImport.Models;
using LifeSync.API.Features.Authentication.Login.Models;
using LifeSync.API.Features.Authentication.Register.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.Expenses;
using LifeSync.API.Models.Incomes;
using LifeSync.Tests.Integration.Infrastructure;
using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace LifeSync.Tests.Integration.Features.AccountImport;

public class AccountImportEndpointTests : IntegrationTestsBase
{
    public AccountImportEndpointTests(IntegrationTestsWebAppFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task Import_ShouldImportUserData_WhenTypeIsJsonAndValidJsonFileIsProvided()
    {
        // Arrange
        RegisterRequest registerRequest = DefaultUserAccount.RegisterUserRequest;
        LoginResponse loginResponse = await LoginUserAsync(registerRequest.Email, registerRequest.Password);
        HttpClient.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", loginResponse.AccessToken);

        ImportAccountData importData = new()
        {
            ProfileData =
                new ImportAccountProfile { BalanceAmount = 1600.0m, BalanceCurrency = "BGN" },
            ExpenseTransactions = new List<ImportAccountExpenseTransaction>
            {
                new()
                {
                    Amount = 450.0m,
                    Currency = "BGN",
                    Description = "Groceries - Store Name#1",
                    ExpenseType = ExpenseType.Needs,
                    Date = new DateOnly(2025, 11, 23)
                }
            },
            IncomeTransactions = new List<ImportAccountIncomeTransaction>
            {
                new()
                {
                    Amount = 700.0m,
                    Currency = "BGN",
                    Description = "Salary - October 2025",
                    Date = new DateOnly(2025, 11, 23)
                }
            }
        };

        string jsonContent = JsonSerializer.Serialize(importData);
        using MultipartFormDataContent form = AccountImportDataHelper.CreateImportForm(
            AccountImportFileFormat.Json, jsonContent, "import.json", "application/json");

        HttpResponseMessage importResponse = await HttpClient.PostAsync("/api/accountImport", form);

        // Assert - response
        importResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        ImportResult? result = await importResponse.Content.ReadFromJsonAsync<ImportResult>(
            new JsonSerializerOptions(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } });
        result!.NewTransactions.Should().HaveCount(2);
        result.SkippedTransactions.Should().BeEmpty();
        result.BalanceBefore.Should().Be(DefaultUserAccount.CompleteWelcomeRequest.StartingBalance);
        result.BalanceAfter.Should().Be(importData.ProfileData.BalanceAmount);

        // Assert - DB state
        User? updatedUser = await DbContext.Users
            .AsNoTracking()
            .Include(x => x.ExpenseTransactions)
            .Include(x => x.IncomeTransactions)
            .FirstOrDefaultAsync(x => x.Email == registerRequest.Email);

        updatedUser.Should().NotBeNull();

        // Profile
        updatedUser!.Balance.Amount.Should().Be(importData.ProfileData.BalanceAmount);
        updatedUser.Balance.CurrencyCode.Should().Be(importData.ProfileData.BalanceCurrency);

        // Expense transactions
        updatedUser.ExpenseTransactions.Should().HaveCount(1);
        ExpenseTransaction savedExpense = updatedUser.ExpenseTransactions.Single();
        ImportAccountExpenseTransaction expectedExpense = importData.ExpenseTransactions.Single();
        savedExpense.Amount.Amount.Should().Be(expectedExpense.Amount);
        savedExpense.Amount.CurrencyCode.Should().Be(expectedExpense.Currency);
        savedExpense.Description.Should().Be(expectedExpense.Description);
        savedExpense.ExpenseType.Should().Be(expectedExpense.ExpenseType);
        savedExpense.Date.Should().Be(expectedExpense.Date);

        // Income transactions
        updatedUser.IncomeTransactions.Should().HaveCount(1);
        IncomeTransaction savedIncome = updatedUser.IncomeTransactions.Single();
        ImportAccountIncomeTransaction expectedIncome = importData.IncomeTransactions.Single();
        savedIncome.Amount.Amount.Should().Be(expectedIncome.Amount);
        savedIncome.Amount.CurrencyCode.Should().Be(expectedIncome.Currency);
        savedIncome.Description.Should().Be(expectedIncome.Description);
        savedIncome.Date.Should().Be(expectedIncome.Date);
    }

    [Fact]
    public async Task Preview_ShouldReturnComparisonAndSaveNothing_WhenValidJsonFileIsProvided()
    {
        LoginResponse loginResponse = await LoginUserAsync(
            DefaultUserAccount.RegisterUserRequest.Email,
            DefaultUserAccount.RegisterUserRequest.Password);
        HttpClient.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", loginResponse.AccessToken);
        decimal balance = GetDefaultUser().Balance.Amount;
        using MultipartFormDataContent form = AccountImportDataHelper.CreateImportForm(
            AccountImportFileFormat.Json,
            """
            {
              "ProfileData": { "BalanceAmount": 1234.56, "BalanceCurrency": "BGN" },
              "IncomeTransactions": [
                { "Amount": 50, "Currency": "BGN", "Description": "Only previewed", "Date": "2025-01-15" }
              ]
            }
            """,
            "import.json",
            "application/json");

        HttpResponseMessage response = await HttpClient.PostAsync("/api/accountImport/preview", form);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        ImportResult? result = await response.Content.ReadFromJsonAsync<ImportResult>(
            new JsonSerializerOptions(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } });
        result!.NewTransactions.Should().ContainSingle().Which.Description.Should().Be("Only previewed");
        result.BalanceBefore.Should().Be(balance);
        result.BalanceAfter.Should().Be(1234.56m);

        User user = await DbContext.Users.AsNoTracking()
            .SingleAsync(u => u.Email == DefaultUserAccount.RegisterUserRequest.Email);
        user.Balance.Amount.Should().Be(balance);
        (await DbContext.IncomeTransactions.AnyAsync(i => i.Description == "Only previewed")).Should().BeFalse();
    }
}