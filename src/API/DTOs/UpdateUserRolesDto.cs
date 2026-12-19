using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class UpdateUserRolesDto
{
    [Required]
    public List<string> Roles { get; set; } = [];
}
