using FastEndpoints;
using FluentValidation;
using LifeSync.API;
using LifeSync.API.BackgroundJobs;
using LifeSync.API.Extensions;
using LifeSync.API.OpenApi;
using LifeSync.API.Persistence;
using LifeSync.API.Shared.Services;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Serilog;

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .CreateLogger();

builder.Host.UseSerilog();

builder.Services.AddJsonOptions();

builder.Services.AddApplicationSecrets();
builder.Services.AddHttpContextAccessor();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<TransactionDateValidation>();
builder.Services.AddValidatorsFromAssemblyContaining<IApiMarker>();

builder.Services.AddIdentityServices();

await builder.Services.AddJwtAuthentication();

builder.Services.AddAuthorization();

builder.Services.AddDbContext<ApplicationDbContext>();

builder.Services.AddGlobalErrorHandling();

builder.Services.AddApplicationServices();

// Add CORS policy to allow the frontend to communicate with the backend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", builder =>
    {
        builder.WithOrigins(
                "http://localhost:4200",
                "http://localhost:4300",
                "https://localhost:4200",
                "https://localhost:4300")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.AddRateLimitingPolicies();

builder.Services.AddHostedService<RefreshTokenCleanupJob>();

builder.Services.AddFastEndpoints();

builder.Services.AddControllers();

builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer<BearerSecuritySchemeTransformer>();
});

WebApplication app = builder.Build();

using (IServiceScope scope = app.Services.CreateScope())
{
    ApplicationDbContext context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

    await context.Database.MigrateAsync();
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/openapi/v1.json", "My API V1");
    });
    app.UseCors("AllowFrontend");
    app.UseHttpsRedirection();
}
else
{
    string? trustedNetwork = app.Configuration["TRUSTED_WEB_NETWORK"];
    if (!string.IsNullOrWhiteSpace(trustedNetwork))
    {
        ForwardedHeadersOptions options = new()
        {
            ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto,
            RequireHeaderSymmetry = true
        };
        options.KnownIPNetworks.Clear();
        options.KnownProxies.Clear();
        options.KnownIPNetworks.Add(System.Net.IPNetwork.Parse(trustedNetwork));
        app.UseForwardedHeaders(options);
    }

    app.MapGet("/health/live", () => Results.Ok());
    app.MapGet("/health/ready", async (ApplicationDbContext context, CancellationToken cancellationToken) =>
        await context.Database.CanConnectAsync(cancellationToken)
            ? Results.Ok()
            : Results.StatusCode(StatusCodes.Status503ServiceUnavailable));
}

app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.UseGlobalErrorHandling();

app.UseFastEndpoints();
app.MapControllers();

try
{
    Log.Information("Starting up the web host");

    await app.RunAsync();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Host terminated unexpectedly");
}
finally
{
    await Log.CloseAndFlushAsync();
}