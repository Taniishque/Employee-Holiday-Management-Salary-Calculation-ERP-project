using Microsoft.AspNetCore.Mvc;
using HolidayLeaveSalaryApi.Repositories.Interface;

namespace HolidayLeaveSalaryApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SalaryController : ControllerBase
{
    private readonly ISalaryRepository _salaryRepository;

    public SalaryController(ISalaryRepository salaryRepository)
    {
        _salaryRepository = salaryRepository;
    }

    // GET: /api/salary/calculate?userId=1&month=8&year=2026
    [HttpGet("calculate")]
    public async Task<IActionResult> CalculateSalary([FromQuery] int userId, [FromQuery] int month, [FromQuery] int year)
    {
        try
        {
            if (userId <= 0 || month < 1 || month > 12 || year < 2000 || year > 2100)
            {
                return BadRequest(new { message = "Invalid parameters provided for salary calculation." });
            }

            var result = await _salaryRepository.CalculateSalaryAsync(userId, month, year);

            return Ok(new
            {
                message = "Salary calculated successfully.",
                data = result
            });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, new
            {
                message = "Something went wrong.",
                error = ex.Message
            });
        }
    }
}
