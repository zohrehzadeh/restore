using API.Data;
using API.Enteties;

namespace API.Services;

public class AuditService(StoreContext context) : IAuditService
{
    public void Log(string actorEmail, string action, string entityName, string entityId, string? details = null)
    {
        context.AuditLogs.Add(new AuditLog
        {
            ActorEmail = actorEmail,
            Action = action,
            EntityName = entityName,
            EntityId = entityId,
            Details = details,
            CreatedAt = DateTime.UtcNow
        });
    }

    public async Task LogAndSaveAsync(
        string actorEmail,
        string action,
        string entityName,
        string entityId,
        string? details = null,
        CancellationToken cancellationToken = default)
    {
        Log(actorEmail, action, entityName, entityId, details);
        await context.SaveChangesAsync(cancellationToken);
    }
}
