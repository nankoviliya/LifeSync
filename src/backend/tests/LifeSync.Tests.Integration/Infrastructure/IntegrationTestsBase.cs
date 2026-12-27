using LifeSync.API.Features.Authentication.Login.Models;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Persistence;
using LifeSync.Common.Required;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace LifeSync.Tests.Integration.Infrastructure;

public abstract class IntegrationTestsBase : IClassFixture<IntegrationTestsWebAppFactory>, IAsyncLifetime
{
    private readonly IServiceScope _scope;

    protected HttpClient HttpClient { get; }
    protected ApplicationDbContext DbContext { get; }

    protected IntegrationTestsBase(IntegrationTestsWebAppFactory factory)
    {
        _scope = factory.Services.CreateScope();

        HttpClient = factory.CreateClient();
        DbContext = _scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        if (DbContext.Database.GetPendingMigrations().Any())
        {
            DbContext.Database.Migrate();
        }
    }

    protected virtual Task OnInitializeAsync() => Task.CompletedTask;
    protected virtual Task OnDisposeAsync() => Task.CompletedTask;

    protected User GetDefaultUser() =>
        DbContext.Users.FirstOrDefault(x => x.Email == DefaultUserAccount.RegisterUserRequest.Email) ??
        throw new InvalidOperationException("Default user should be inserted");

    protected async Task<LoginResponse> LoginUserAsync(string email, string password)
    {
        LoginRequest loginRequest = new() { Email = email, Password = password };

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync($"/api/auth/login", loginRequest);

        LoginResponse loginResponse = await response.Content.ReadFromJsonAsync<LoginResponse>() ??
                                      throw new InvalidOperationException("Login failed");

        return loginResponse;
    }

    protected async Task SignInUserWithPendingWelcomeAsync(string email)
    {
        const string password = "Test!Pa$$Wor1d";
        User user = User.CreateWithPendingWelcome(
            email.ToRequiredString(),
            email.ToRequiredString(),
            "EUR".ToRequiredString(),
            DefaultUserAccount.EnglishLanguageId.ToRequiredStruct());

        UserManager<User> userManager = _scope.ServiceProvider.GetRequiredService<UserManager<User>>();
        IdentityResult result = await userManager.CreateAsync(user, password);
        if (!result.Succeeded)
        {
            throw new InvalidOperationException("User with pending Welcome should be created");
        }

        LoginResponse login = await LoginUserAsync(email, password);
        HttpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login.AccessToken);
    }

    public async Task InitializeAsync()
    {
        await HttpClient.InsertDefaultUserAsync(DefaultUserAccount.RegisterUserRequest);
        await OnInitializeAsync();
    }

    public async Task DisposeAsync()
    {
        try
        {
            await OnDisposeAsync();
        }
        finally
        {
            _scope.Dispose();
        }
    }
}