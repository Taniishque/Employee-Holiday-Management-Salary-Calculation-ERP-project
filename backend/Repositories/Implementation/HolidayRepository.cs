using Microsoft.EntityFrameworkCore;
using HolidayLeaveSalaryApi.Data;
using HolidayLeaveSalaryApi.Models;
using HolidayLeaveSalaryApi.Repositories.Interface;

namespace HolidayLeaveSalaryApi.Repositories.Implementation;

public class HolidayRepository : IHolidayRepository
{
    private readonly AppDbContext _context;

    public HolidayRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Holiday>> GetAllHolidaysAsync()
    {
        return await _context.Holidays
            .OrderBy(h => h.HolidayDate)
            .ToListAsync();
    }

    public async Task<Holiday?> GetHolidayByDateAsync(DateTime date)
    {
        return await _context.Holidays
            .FirstOrDefaultAsync(h => h.HolidayDate.Date == date.Date);
    }

    public async Task<Holiday> AddHolidayAsync(Holiday holiday)
    {
        _context.Holidays.Add(holiday);
        await _context.SaveChangesAsync();
        return holiday;
    }

    public async Task<(int added, int skipped)> AddHolidaysBulkAsync(IEnumerable<Holiday> holidays)
    {
        var existingDates = (await _context.Holidays.Select(h => h.HolidayDate.Date).ToListAsync()).ToHashSet();
        var toAdd = new List<Holiday>();
        int skipped = 0;

        foreach (var h in holidays)
        {
            if (existingDates.Contains(h.HolidayDate.Date))
            {
                skipped++;
            }
            else
            {
                toAdd.Add(h);
                existingDates.Add(h.HolidayDate.Date);
            }
        }

        if (toAdd.Count > 0)
        {
            _context.Holidays.AddRange(toAdd);
            await _context.SaveChangesAsync();
        }

        return (toAdd.Count, skipped);
    }
}
