using LifeSync.API.Models.Abstractions;
using LifeSync.API.Models.ApplicationUser;
using LifeSync.API.Models.Expenses;
using LifeSync.API.Models.Incomes;
using LifeSync.API.Models.Languages;
using LifeSync.API.Models.RefreshTokens;
using LifeSync.Common.Required;
using Microsoft.EntityFrameworkCore;

namespace LifeSync.API.Persistence;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);

        base.OnModelCreating(modelBuilder);
    }

    public override int SaveChanges()
    {
        UpdateTimestamps();
        return base.SaveChanges();
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        UpdateTimestamps();
        return base.SaveChangesAsync(cancellationToken);
    }

    // An update without a change makes other changes of this user wait until the current transaction ends.
    public Task LockUserAsync(RequiredString userId, CancellationToken cancellationToken) =>
        Users.Where(u => u.Id == userId.Value)
            .ExecuteUpdateAsync(
                user => user.SetProperty(u => u.HasCompletedWelcome, u => u.HasCompletedWelcome),
                cancellationToken);

    private void UpdateTimestamps()
    {
        var entries = ChangeTracker.Entries<Entity>();
        var now = DateTime.UtcNow;

        foreach (var entry in entries)
        {
            if (entry.State == EntityState.Added)
            {
                entry.Property(nameof(Entity.CreatedAt)).CurrentValue = now;
                entry.Property(nameof(Entity.UpdatedAt)).CurrentValue = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Property(nameof(Entity.UpdatedAt)).CurrentValue = now;
            }
        }
    }

    public DbSet<Language> Languages { get; set; }

    public DbSet<ExpenseTransaction> ExpenseTransactions { get; set; }

    public DbSet<IncomeTransaction> IncomeTransactions { get; set; }

    public DbSet<User> Users { get; set; }

    public DbSet<RefreshToken> RefreshTokens { get; set; }
}