using HolidayLeaveSalaryApi.Models;
using Microsoft.EntityFrameworkCore;

namespace HolidayLeaveSalaryApi.Data;

public static class DbInitializer
{
    public static void Seed(AppDbContext context)
    {
        context.Database.EnsureCreated();

        // Seed Users if empty
        if (!context.Users.Any())
        {
            var users = new List<User>
            {
                new User
                {
                    Username = "admin",
                    Email = "admin@company.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
                    FullName = "System Administrator",
                    Role = "Admin",
                    MonthlySalary = 75000,
                    CreatedAt = DateTime.UtcNow
                },
                new User
                {
                    Username = "supervisor",
                    Email = "supervisor@company.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
                    FullName = "Operations Supervisor",
                    Role = "Supervisor",
                    MonthlySalary = 55000,
                    CreatedAt = DateTime.UtcNow
                },
                new User
                {
                    Username = "employee1",
                    Email = "johndoe@company.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
                    FullName = "John Doe",
                    Role = "Employee",
                    MonthlySalary = 30000,
                    CreatedAt = DateTime.UtcNow
                },
                new User
                {
                    Username = "employee2",
                    Email = "sarahsmith@company.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
                    FullName = "Sarah Smith",
                    Role = "Employee",
                    MonthlySalary = 45000,
                    CreatedAt = DateTime.UtcNow
                }
            };

            context.Users.AddRange(users);
            context.SaveChanges();
        }

        // Seed Holidays if empty
        if (!context.Holidays.Any())
        {
            var holidays = new List<Holiday>
            {
                new Holiday
                {
                    HolidayName = "Republic Day",
                    HolidayDate = new DateTime(2026, 1, 26),
                    Description = "National Holiday",
                    CreatedAt = DateTime.UtcNow
                },
                new Holiday
                {
                    HolidayName = "Independence Day",
                    HolidayDate = new DateTime(2026, 8, 15),
                    Description = "National Holiday",
                    CreatedAt = DateTime.UtcNow
                },
                new Holiday
                {
                    HolidayName = "Janmashtami",
                    HolidayDate = new DateTime(2026, 8, 25),
                    Description = "Regional Festival Holiday",
                    CreatedAt = DateTime.UtcNow
                },
                new Holiday
                {
                    HolidayName = "Gandhi Jayanti",
                    HolidayDate = new DateTime(2026, 10, 2),
                    Description = "National Holiday",
                    CreatedAt = DateTime.UtcNow
                },
                new Holiday
                {
                    HolidayName = "Christmas",
                    HolidayDate = new DateTime(2026, 12, 25),
                    Description = "Festival Holiday",
                    CreatedAt = DateTime.UtcNow
                }
            };

            context.Holidays.AddRange(holidays);
            context.SaveChanges();
        }

        // Seed sample leaves for employee1 if empty
        if (!context.Leaves.Any())
        {
            var john = context.Users.FirstOrDefault(u => u.Username == "employee1");
            if (john != null)
            {
                var leaves = new List<Leave>
                {
                    new Leave
                    {
                        UserId = john.UserId,
                        StartDate = new DateTime(2026, 8, 10), // Monday
                        EndDate = new DateTime(2026, 8, 11),   // Tuesday (2 days approved leave)
                        Reason = "Personal Emergency",
                        Status = "Approved",
                        AppliedOn = DateTime.UtcNow.AddDays(-10)
                    },
                    new Leave
                    {
                        UserId = john.UserId,
                        StartDate = new DateTime(2026, 8, 18), // Tuesday (1 day pending leave)
                        EndDate = new DateTime(2026, 8, 18),
                        Reason = "Medical Checkup",
                        Status = "Pending",
                        AppliedOn = DateTime.UtcNow.AddDays(-5)
                    }
                };

                context.Leaves.AddRange(leaves);
                context.SaveChanges();
            }
        }
    }
}
