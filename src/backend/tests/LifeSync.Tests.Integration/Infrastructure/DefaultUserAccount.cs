using LifeSync.API.Features.Account.CompleteWelcome.Models;
using LifeSync.API.Features.Authentication.Register.Models;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace LifeSync.Tests.Integration.Infrastructure;

public static class DefaultUserAccount
{
    public static readonly Guid EnglishLanguageId = Guid.Parse("A0B10002-1A2B-4C3D-9E10-000000000002");

    public static RegisterRequest RegisterUserRequest = new()
    {
        Email = "testUser@gmail.com",
        Password = "Test!Pa$$Wor1d"
    };

    public static CompleteWelcomeRequest CompleteWelcomeRequest = new()
    {
        FirstName = "Test",
        LastName = "User",
        StartingBalance = 1000,
        Currency = "BGN",
        LanguageId = EnglishLanguageId
    };

    public static async Task InsertDefaultUserAsync(this HttpClient httpClient, RegisterRequest request)
    {
        HttpResponseMessage registerResponse = await httpClient.PostAsJsonAsync("/api/auth/register", request);
        if (!registerResponse.IsSuccessStatusCode)
        {
            return;
        }

        RegisterResponse? auth = await registerResponse.Content.ReadFromJsonAsync<RegisterResponse>();

        using HttpRequestMessage welcomeRequest = new(HttpMethod.Post, "/api/account/welcome")
        {
            Content = JsonContent.Create(CompleteWelcomeRequest)
        };
        welcomeRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", auth!.AccessToken);

        await httpClient.SendAsync(welcomeRequest);
    }
}