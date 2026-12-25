using FluentAssertions;
using LifeSync.API.Features.AccountExport;
using LifeSync.API.Features.AccountExport.DataExporters;
using LifeSync.API.Features.AccountImport;
using LifeSync.API.Features.AccountImport.DataReaders;
using LifeSync.API.Features.AccountImport.Models;
using LifeSync.Common.Required;
using LifeSync.Tests.Unit.Features.AccountExport;
using Microsoft.AspNetCore.Http;
using System.Text;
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
        result!.ProfileData.BalanceAmount.Should().Be(expectedData.ProfileData.BalanceAmount);
        result.ProfileData.BalanceCurrency.Should().Be(expectedData.ProfileData.BalanceCurrency);
        result.ProfileData.LanguageCode.Should().Be(expectedData.ProfileData.LanguageCode);
        result.ExpenseTransactions.Should().HaveCount(1);
        result.IncomeTransactions.Should().HaveCount(1);
    }

    [Fact]
    public async Task ReadAsync_ShouldPreserveCalendarDates_WhenReadingAnExport()
    {
        JsonAccountDataExporter exporter = new();
        ExportAccountResponse export = await exporter.Export(ExportData.GetData(), CancellationToken.None);
        string json = Encoding.UTF8.GetString(Convert.FromBase64String(export.EncodedData));
        IFormFile file = ImportData.CreateSubstituteFormFile(export.FileName, json);

        ImportAccountData? result = await new JsonAccountDataReader().ReadAsync(file, CancellationToken.None);

        result.Should().NotBeNull();
        result!.ExpenseTransactions.Single().Date.Should().Be(new DateOnly(2025, 1, 1));
        result.IncomeTransactions.Single().Date.Should().Be(new DateOnly(2025, 1, 1));
    }

    [Fact]
    public async Task ReadAsync_WithEmptyJson_ShouldReturnNull()
    {
        JsonAccountDataReader dataReader = new();

        IFormFile file = ImportData.CreateSubstituteFormFile("empty.json", "null");

        ImportAccountData? result = await dataReader.ReadAsync(file, CancellationToken.None);

        result.Should().BeNull();
    }

    [Theory]
    [InlineData("{ invalid json }")]
    [InlineData("")]
    [InlineData("""{"IncomeTransactions":[{"Amount":50,"Currency":"BGN","Description":"Salary","Date":"2025-01-15T12:30:00Z"}]}""")]
    public async Task ReadAsync_ShouldReturnNull_WhenJsonIsInvalidOrContainsTimestamp(string json)
    {
        JsonAccountDataReader dataReader = new();
        IFormFile file = ImportData.CreateSubstituteFormFile("invalid.json", json);

        ImportAccountData? result = await dataReader.ReadAsync(file, CancellationToken.None);

        result.Should().BeNull();
    }
}