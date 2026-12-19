using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class CreateProductDto
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required, StringLength(2000, MinimumLength = 10)]
    public string Description { get; set; } = string.Empty;

    [Range(100, long.MaxValue)]
    public long Price { get; set; }

    [Required]
    public IFormFile File { get; set; } = null!;

    [Required, StringLength(50)]
    public string Type { get; set; } = string.Empty;

    [Required, StringLength(50)]
    public string Brand { get; set; } = string.Empty;

    [Range(0, int.MaxValue)]
    public int Quantity { get; set; }
}
