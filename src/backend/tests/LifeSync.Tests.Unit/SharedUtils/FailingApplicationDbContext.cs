using LifeSync.API.Persistence;
using Microsoft.EntityFrameworkCore;

namespace LifeSync.Tests.Unit.SharedUtils;

public class FailingApplicationDbContext : ApplicationDbContext
{
    private bool _saveChangesShouldFail;

    public FailingApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public void SetSaveChangesShouldFail(bool value) => _saveChangesShouldFail = value;

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        if (_saveChangesShouldFail)
        {
            throw new DbUpdateException("Simulated database error");
        }

        return await base.SaveChangesAsync(cancellationToken);
    }
}