using Microsoft.AspNetCore.Mvc;
using HolidayLeaveSalaryApi.DTOs;
using HolidayLeaveSalaryApi.Models;
using HolidayLeaveSalaryApi.Repositories.Interface;
using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;

namespace HolidayLeaveSalaryApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HolidaysController : ControllerBase
{
    private readonly IHolidayRepository _holidayRepository;

    public HolidaysController(IHolidayRepository holidayRepository)
    {
        _holidayRepository = holidayRepository;
    }

    // GET: /api/holidays
    [HttpGet]
    public async Task<IActionResult> GetHolidays()
    {
        var holidays = await _holidayRepository.GetAllHolidaysAsync();
        var dtos = holidays.Select(h => new HolidayDto
        {
            HolidayId = h.HolidayId,
            HolidayName = h.HolidayName,
            HolidayDate = h.HolidayDate,
            Description = h.Description,
            CreatedAt = h.CreatedAt
        });

        return Ok(dtos);
    }

    // POST: /api/holidays
    [HttpPost]
    public async Task<IActionResult> AddHoliday([FromBody] CreateHolidayDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var targetDate = dto.HolidayDate.Date;
        var existing = await _holidayRepository.GetHolidayByDateAsync(targetDate);
        if (existing != null)
        {
            return StatusCode(StatusCodes.Status409Conflict, new { message = "Holiday already exists for this date." });
        }

        var holiday = new Holiday
        {
            HolidayName = dto.HolidayName.Trim(),
            HolidayDate = targetDate,
            Description = dto.Description?.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        var created = await _holidayRepository.AddHolidayAsync(holiday);

        var result = new HolidayDto
        {
            HolidayId = created.HolidayId,
            HolidayName = created.HolidayName,
            HolidayDate = created.HolidayDate,
            Description = created.Description,
            CreatedAt = created.CreatedAt
        };

        return StatusCode(StatusCodes.Status201Created, new
        {
            message = "Holiday added successfully.",
            data = result
        });
    }

    // POST: /api/holidays/upload
    [HttpPost("upload")]
    public async Task<IActionResult> UploadHolidays(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "Please upload a valid CSV file." });
        }

        var bulkList = new List<Holiday>();

        using var stream = file.OpenReadStream();
        using var reader = new StreamReader(stream);
        using var csv = new CsvReader(reader, new CsvConfiguration(CultureInfo.InvariantCulture)
        {
            HasHeaderRecord = true,
            HeaderValidated = null,
            MissingFieldFound = null
        });

        if (csv.Read())
        {
            csv.ReadHeader();
            while (csv.Read())
            {
                var name = csv.GetField<string>("HolidayName") ?? csv.GetField<string>("holidayName") ?? csv.GetField<string>(0);
                var dateStr = csv.GetField<string>("HolidayDate") ?? csv.GetField<string>("holidayDate") ?? csv.GetField<string>(1);
                var desc = csv.GetField<string>("Description") ?? csv.GetField<string>("description") ?? csv.GetField<string>(2);

                if (string.IsNullOrWhiteSpace(name) || name.Length < 3 || string.IsNullOrWhiteSpace(dateStr))
                {
                    continue;
                }

                if (DateTime.TryParse(dateStr, CultureInfo.InvariantCulture, DateTimeStyles.None, out var holidayDate) ||
                    DateTime.TryParseExact(dateStr, new[] { "yyyy-MM-dd", "dd-MM-yyyy", "MM/dd/yyyy", "dd/MM/yyyy" }, CultureInfo.InvariantCulture, DateTimeStyles.None, out holidayDate))
                {
                    bulkList.Add(new Holiday
                    {
                        HolidayName = name.Trim(),
                        HolidayDate = holidayDate.Date,
                        Description = desc?.Trim(),
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }
        }

        var (added, skipped) = await _holidayRepository.AddHolidaysBulkAsync(bulkList);

        return StatusCode(StatusCodes.Status201Created, new
        {
            message = $"{added} holiday(s) uploaded successfully. {skipped} duplicate(s) skipped.",
            count = added,
            skipped = skipped
        });
    }
}
