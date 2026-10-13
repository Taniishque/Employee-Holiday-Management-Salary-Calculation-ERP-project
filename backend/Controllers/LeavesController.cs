using Microsoft.AspNetCore.Mvc;
using HolidayLeaveSalaryApi.DTOs;
using HolidayLeaveSalaryApi.Models;
using HolidayLeaveSalaryApi.Repositories.Interface;

namespace HolidayLeaveSalaryApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LeavesController : ControllerBase
{
    private readonly ILeaveRepository _leaveRepository;
    private readonly IHolidayRepository _holidayRepository;

    public LeavesController(ILeaveRepository leaveRepository, IHolidayRepository holidayRepository)
    {
        _leaveRepository = leaveRepository;
        _holidayRepository = holidayRepository;
    }

    // GET: /api/leaves
    [HttpGet]
    public async Task<IActionResult> GetLeaves([FromQuery] int? userId)
    {
        var leaves = await _leaveRepository.GetLeavesAsync(userId);
        var dtos = leaves.Select(l => new LeaveDto
        {
            LeaveId = l.LeaveId,
            UserId = l.UserId,
            EmployeeName = l.User != null ? l.User.FullName : "Unknown",
            StartDate = l.StartDate,
            EndDate = l.EndDate,
            Reason = l.Reason,
            Status = l.Status,
            AppliedOn = l.AppliedOn
        });

        return Ok(dtos);
    }

    // POST: /api/leaves
    [HttpPost]
    public async Task<IActionResult> ApplyLeave([FromBody] ApplyLeaveDto dto)
    {
        if (dto.StartDate.Date > dto.EndDate.Date)
        {
            return BadRequest(new { message = "Start date cannot be after end date." });
        }

        var holidays = await _holidayRepository.GetAllHolidaysAsync();
        var holidaySet = holidays.Select(h => h.HolidayDate.Date).ToHashSet();

        var currentDate = dto.StartDate.Date;
        var lastDate = dto.EndDate.Date;

        while (currentDate <= lastDate)
        {
            // FR-05 & FR-06: Check Saturday / Sunday
            if (currentDate.DayOfWeek == DayOfWeek.Saturday || currentDate.DayOfWeek == DayOfWeek.Sunday)
            {
                return BadRequest(new { message = "Leave cannot be applied on weekend or holiday." });
            }

            // FR-07: Check configured holiday list
            if (holidaySet.Contains(currentDate))
            {
                return BadRequest(new { message = "Leave cannot be applied on weekend or holiday." });
            }

            currentDate = currentDate.AddDays(1);
        }

        var leave = new Leave
        {
            UserId = dto.UserId,
            StartDate = dto.StartDate.Date,
            EndDate = dto.EndDate.Date,
            Reason = dto.Reason,
            Status = "Pending",
            AppliedOn = DateTime.UtcNow
        };

        var created = await _leaveRepository.ApplyLeaveAsync(leave);

        return StatusCode(StatusCodes.Status201Created, new
        {
            message = "Leave applied successfully.",
            data = new LeaveDto
            {
                LeaveId = created.LeaveId,
                UserId = created.UserId,
                EmployeeName = created.User?.FullName ?? "",
                StartDate = created.StartDate,
                EndDate = created.EndDate,
                Reason = created.Reason,
                Status = created.Status,
                AppliedOn = created.AppliedOn
            }
        });
    }

    // PUT: /api/leaves/{id}/status
    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateLeaveStatus(int id, [FromBody] UpdateLeaveStatusDto dto)
    {
        if (dto.Status != "Approved" && dto.Status != "Rejected" && dto.Status != "Pending")
        {
            return BadRequest(new { message = "Invalid status. Must be Approved, Rejected, or Pending." });
        }

        var success = await _leaveRepository.UpdateLeaveStatusAsync(id, dto.Status);
        if (!success)
        {
            return NotFound(new { message = "Leave record not found." });
        }

        return Ok(new { message = $"Leave status updated to {dto.Status}.", status = dto.Status });
    }
}
