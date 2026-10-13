using HolidayLeaveSalaryApi.Models;

namespace HolidayLeaveSalaryApi.Repositories.Interface;

public interface ILeaveRepository
{
    Task<IEnumerable<Leave>> GetLeavesAsync(int? userId = null);
    Task<Leave?> GetLeaveByIdAsync(int id);
    Task<Leave> ApplyLeaveAsync(Leave leave);
    Task<bool> UpdateLeaveStatusAsync(int id, string status);
}
