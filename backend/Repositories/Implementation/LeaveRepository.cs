using Microsoft.EntityFrameworkCore;
using HolidayLeaveSalaryApi.Data;
using HolidayLeaveSalaryApi.Models;
using HolidayLeaveSalaryApi.Repositories.Interface;

namespace HolidayLeaveSalaryApi.Repositories.Implementation;

public class LeaveRepository : ILeaveRepository
{
    private readonly AppDbContext _context;

    public LeaveRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Leave>> GetLeavesAsync(int? userId = null)
    {
        var query = _context.Leaves.Include(l => l.User).AsQueryable();
        if (userId.HasValue && userId.Value > 0)
        {
            query = query.Where(l => l.UserId == userId.Value);
        }
        return await query.OrderByDescending(l => l.AppliedOn).ToListAsync();
    }

    public async Task<Leave?> GetLeaveByIdAsync(int id)
    {
        return await _context.Leaves.Include(l => l.User).FirstOrDefaultAsync(l => l.LeaveId == id);
    }

    public async Task<Leave> ApplyLeaveAsync(Leave leave)
    {
        _context.Leaves.Add(leave);
        await _context.SaveChangesAsync();
        return leave;
    }

    public async Task<bool> UpdateLeaveStatusAsync(int id, string status)
    {
        var leave = await _context.Leaves.FindAsync(id);
        if (leave == null) return false;

        leave.Status = status;
        await _context.SaveChangesAsync();
        return true;
    }
}
