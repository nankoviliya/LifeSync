using FluentAssertions;
using LifeSync.API.Features.AccountImport;
using LifeSync.API.Features.AccountImport.DataReaders;
using LifeSync.API.Features.AccountImport.Models;
using LifeSync.Common.Required;
using Microsoft.AspNetCore.Http;
using System.Text.Json;

namespace LifeSync.Tests.Unit.Features.AccountImport.DataReaders;

public class JsonAccountDataReaderTests
{
    private readonly string _testLanguageCode = "en";

    [Fact]
    public void Format_ShouldReturnJson()
    {
        JsonAccountDataReader dataReader = new();

        AccountImportFileFormat result = dataReader.Format;

        result.Should().Be(AccountImportFileFormat.Json);
    }

    [Fact]
    public async Task ReadAsync_WithValidJson_ShouldDeserializeSuccessfully()
    {
        JsonAccountDataReader dataReader = new();

        ImportAccountData expectedData = ImportData.GetData(_testLanguageCode.ToRequiredString());

        string json = JsonSerializer.Serialize(expectedData);
        IFormFile file = ImportData.CreateSubstituteFormFile("test.json", json);

        ImportAccountData? result = await dataReader.ReadAsync(file, CancellationToken.None);

        result.Should().NotBeNull();
        result.Should().NotBeNull();
        result!.ProfileData.BalanceAmount.Should().Be(expectedData.ProfileData.BalanceAmount);
        result.ProfileData.BalanceCurrency.Should().Be(expectedData.ProfileData.BalanceCurrency);
        result.ProfileData.LanguageCode.Should().Be(expectedData.ProfileData.LanguageCode);
        result.ExpenseTransactions.Should().HaveCount(1);
        result.IncomeTransactions.Should().HaveCount(1);
    }

    [Fact]
    public async Task ReadAsync_WithEmptyJson_ShouldReturnNull()
    {
        JsonAccountDataReader dataReader = new();

        IFormFile file = ImportData.CreateSubstituteFormFile("empty.json", "null");

        ImportAccountData? result = await dataReader.ReadAsync(file, CancellationToken.None);

        result.Should().BeNull();
    }

    [Fact]
    public async Task ReadAsync_WithInvalidJson_ShouldThrowJsonException()
    {
        JsonAccountDataReader dataReader = new();

        IFormFile file = ImportData.CreateSubstituteFormFile("invalid.json", "{ invalid json }");

        await Assert.ThrowsAsync<JsonException>(() =>
            dataReader.ReadAsync(file, CancellationToken.None));
    }

    [Fact]
    public async Task ReadAsync_WithEmptyFile_ShouldThrowJsonException()
    {
        JsonAccountDataReader dataReader = new();

        IFormFile file = ImportData.CreateSubstituteFormFile("empty.json", string.Empty);

        await Assert.ThrowsAsync<JsonException>(() =>
            dataReader.ReadAsync(file, CancellationToken.None));
    }

    [Fact]
    public async Task ReadAsync_WithNamedAndNumericExpenseTypes_ShouldDeserializeBoth()
    {
        JsonAccountDataReader dataReader = new();

        string json = """
                      {
                        "ProfileData": {
                          "BalanceAmount": 500.0,
                          "BalanceCurrency": "EUR",
                          "LanguageCode": "en"
                        },
                        "ExpenseTransactions": [
                          {
                            "Amount": 25.5,
                            "Currency": "EUR",
                            "Date": "2026-01-10T12:00:00",
                            "Description": "Named enum expense",
                            "ExpenseType": "Needs"
                          },
                          {
                            "Amount": 12.0,
                            "Currency": "EUR",
                            "Date": "2026-01-11T12:00:00Z",
                            "Description": "Numeric enum expense",
                            "ExpenseType": 1
                          }
                        ],
                        "IncomeTransactions": []
                      }
                      """;

        IFormFile file = ImportData.CreateSubstituteFormFile("compat.json", json);

        ImportAccountData? result = await dataReader.ReadAsync(file, CancellationToken.None);

        result.Should().NotBeNull();
        result!.ExpenseTransactions.Should().HaveCount(2);
        result.ExpenseTransactions[0].ExpenseType.Should().Be(LifeSync.API.Models.Expenses.ExpenseType.Needs);
        result.ExpenseTransactions[1].ExpenseType.Should().Be(LifeSync.API.Models.Expenses.ExpenseType.Wants);
    }
}