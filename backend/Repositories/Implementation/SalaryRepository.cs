using System.Globalization;
using Microsoft.EntityFrameworkCore;
using HolidayLeaveSalaryApi.Data;
using HolidayLeaveSalaryApi.DTOs;
using HolidayLeaveSalaryApi.Repositories.Interface;

namespace HolidayLeaveSalaryApi.Repositories.Implementation;

public class SalaryRepository : ISalaryRepository
{
    private readonly AppDbContext _context;

    public SalaryRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<SalaryCalculationResultDto> CalculateSalaryAsync(int userId, int month, int year)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
        {
            throw new KeyNotFoundException($"Employee with ID {userId} not found.");
        }

        int totalDaysInMonth = DateTime.DaysInMonth(year, month);
        var monthStartDate = new DateTime(year, month, 1);
        var monthEndDate = new DateTime(year, month, totalDaysInMonth);

        var holidayDatesInMonth = await _context.Holidays
            .Where(h => h.HolidayDate >= monthStartDate && h.HolidayDate <= monthEndDate)
            .Select(h => h.HolidayDate.Date)
            .ToListAsync();

        var holidaySet = holidayDatesInMonth.ToHashSet();

        int saturdays = 0;
        int sundays = 0;
        int holidaysCount = 0;

        for (int day = 1; day <= totalDaysInMonth; day++)
        {
            var dt = new DateTime(year, month, day);
            if (dt.DayOfWeek == DayOfWeek.Saturday)
            {
                saturdays++;
            }
            else if (dt.DayOfWeek == DayOfWeek.Sunday)
            {
                sundays++;
            }
            else if (holidaySet.Contains(dt.Date))
            {
                holidaysCount++;
            }
        }

        int workingDays = totalDaysInMonth - saturdays - sundays - holidaysCount;
        if (workingDays < 0) workingDays = 0;

        // Fetch ONLY Approved leaves for the user overlapping with this month
        var approvedLeaves = await _context.Leaves
            .Where(l => l.UserId == userId && l.Status == "Approved" &&
                        l.StartDate <= monthEndDate && l.EndDate >= monthStartDate)
            .ToListAsync();

        int approvedLeaveDays = 0;
        foreach (var leave in approvedLeaves)
        {
            var start = leave.StartDate < monthStartDate ? monthStartDate : leave.StartDate;
            var end = leave.EndDate > monthEndDate ? monthEndDate : leave.EndDate;

            for (var d = start.Date; d <= end.Date; d = d.AddDays(1))
            {
                if (d.DayOfWeek != DayOfWeek.Saturday && d.DayOfWeek != DayOfWeek.Sunday && !holidaySet.Contains(d.Date))
                {
                    approvedLeaveDays++;
                }
            }
        }

        decimal monthlySalary = user.MonthlySalary;
        decimal perDaySalary = workingDays > 0 ? Math.Round(monthlySalary / (decimal)workingDays, 4) : 0;
        int payableDays = workingDays - approvedLeaveDays;
        if (payableDays < 0) payableDays = 0;

        decimal payableSalary = Math.Round(perDaySalary * payableDays, 2);

        return new SalaryCalculationResultDto
        {
            UserId = user.UserId,
            EmployeeName = user.FullName,
            Month = month,
            Year = year,
            MonthName = CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(month),
            MonthlySalary = monthlySalary,
            TotalDays = totalDaysInMonth,
            Saturdays = saturdays,
            Sundays = sundays,
            HolidaysCount = holidaysCount,
            WorkingDays = workingDays,
            ApprovedLeaveDays = approvedLeaveDays,
            PerDaySalary = Math.Round(perDaySalary, 2),
            PayableDays = payableDays,
            PayableSalary = payableSalary
        };
    }
}
