using HolidayLeaveSalaryApi.DTOs;

namespace HolidayLeaveSalaryApi.Repositories.Interface;

public interface ISalaryRepository
{
    Task<SalaryCalculationResultDto> CalculateSalaryAsync(int userId, int month, int year);
}
