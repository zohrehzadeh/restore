namespace API.Enteties;

public class AuditLog
{
    public long Id { get; set; }
    public required string ActorEmail { get; set; }
    public required string Action { get; set; }
    public required string EntityName { get; set; }
    public required string EntityId { get; set; }
    public string? Details { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
