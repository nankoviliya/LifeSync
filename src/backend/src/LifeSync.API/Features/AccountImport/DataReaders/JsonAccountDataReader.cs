using LifeSync.API.Features.AccountImport.Models;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace LifeSync.API.Features.AccountImport.DataReaders;

public class JsonAccountDataReader : IAccountDataReader
{
    private static readonly JsonSerializerOptions CachedJsonSerializerOptions = new()
    {
        WriteIndented = true,
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter() }
    };

    public AccountImportFileFormat Format => AccountImportFileFormat.Json;

    public async Task<ImportAccountData?> ReadAsync(IFormFile file, CancellationToken cancellationToken)
    {
        await using Stream stream = file.OpenReadStream();

        try
        {
            return await JsonSerializer.DeserializeAsync<ImportAccountData>(
                stream, CachedJsonSerializerOptions, cancellationToken);
        }
        catch (JsonException)
        {
            return null;
        }
    }
}