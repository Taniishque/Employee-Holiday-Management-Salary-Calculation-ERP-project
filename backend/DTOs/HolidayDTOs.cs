using System.ComponentModel.DataAnnotations;

namespace HolidayLeaveSalaryApi.DTOs;

public class CreateHolidayDto
{
    [Required]
    [MinLength(3, ErrorMessage = "Holiday Name must be at least 3 characters.")]
    public string HolidayName { get; set; } = string.Empty;

    [Required]
    public DateTime HolidayDate { get; set; }

    [MaxLength(250, ErrorMessage = "Description cannot exceed 250 characters.")]
    public string? Description { get; set; }
}

public class HolidayDto
{
    public int HolidayId { get; set; }
    public string HolidayName { get; set; } = string.Empty;
    public DateTime HolidayDate { get; set; }
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
}
