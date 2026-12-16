namespace API.DTOs
{
    public class RegisterDto
    {
        public string DisplayName { get; set; } = string.Empty;
        public required string Email { get; set; }
        public required string Password { get; set; }
    }
}