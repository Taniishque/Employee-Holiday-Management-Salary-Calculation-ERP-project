namespace HolidayLeaveSalaryApi.DTOs;

public class SalaryCalculationResultDto
{
    public int UserId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public int Month { get; set; }
    public int Year { get; set; }
    public string MonthName { get; set; } = string.Empty;
    public decimal MonthlySalary { get; set; }
    public int TotalDays { get; set; }
    public int Saturdays { get; set; }
    public int Sundays { get; set; }
    public int TotalWeekends => Saturdays + Sundays;
    public int HolidaysCount { get; set; }
    public int WorkingDays { get; set; }
    public int ApprovedLeaveDays { get; set; }
    public decimal PerDaySalary { get; set; }
    public int PayableDays { get; set; }
    public decimal PayableSalary { get; set; }
}
