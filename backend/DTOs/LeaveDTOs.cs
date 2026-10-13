using System.ComponentModel.DataAnnotations;

namespace HolidayLeaveSalaryApi.DTOs;

public class ApplyLeaveDto
{
    public int UserId { get; set; }

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    public string Reason { get; set; } = string.Empty;
}

public class UpdateLeaveStatusDto
{
    [Required]
    public string Status { get; set; } = "Approved"; // Approved, Rejected
}

public class LeaveDto
{
    public int LeaveId { get; set; }
    public int UserId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime AppliedOn { get; set; }
}
