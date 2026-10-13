using Microsoft.EntityFrameworkCore;
using HolidayLeaveSalaryApi.Models;

namespace HolidayLeaveSalaryApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Holiday> Holidays => Set<Holiday>();
    public DbSet<Leave> Leaves => Set<Leave>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Holiday>(entity =>
        {
            entity.HasKey(h => h.HolidayId);
            entity.HasIndex(h => h.HolidayDate).IsUnique();
            entity.Property(h => h.HolidayName).HasMaxLength(100).IsRequired();
            entity.Property(h => h.Description).HasMaxLength(250);
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.UserId);
            entity.Property(u => u.MonthlySalary).HasColumnType("decimal(18,2)");
        });

        modelBuilder.Entity<Leave>(entity =>
        {
            entity.HasKey(l => l.LeaveId);
            entity.HasOne(l => l.User)
                  .WithMany(u => u.Leaves)
                  .HasForeignKey(l => l.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
