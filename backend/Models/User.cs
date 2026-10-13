namespace HolidayLeaveSalaryApi.Models;

public class User
{
    public int UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Role { get; set; } = "Employee"; // Admin, Supervisor, Employee
    public decimal MonthlySalary { get; set; } = 30000;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Leave> Leaves { get; set; } = new List<Leave>();
}
