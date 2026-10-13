namespace HolidayLeaveSalaryApi.Models;

public class Leave
{
    public int LeaveId { get; set; }
    public int UserId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending"; // Pending, Approved, Rejected
    public DateTime AppliedOn { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
}
