using HolidayLeaveSalaryApi.DTOs;
using HolidayLeaveSalaryApi.Models;

namespace HolidayLeaveSalaryApi.Repositories.Interface;

public interface IHolidayRepository
{
    Task<IEnumerable<Holiday>> GetAllHolidaysAsync();
    Task<Holiday?> GetHolidayByDateAsync(DateTime date);
    Task<Holiday> AddHolidayAsync(Holiday holiday);
    Task<(int added, int skipped)> AddHolidaysBulkAsync(IEnumerable<Holiday> holidays);
}
