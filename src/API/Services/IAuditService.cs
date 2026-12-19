namespace API.Services;

public interface IAuditService
{
    void Log(string actorEmail, string action, string entityName, string entityId, string? details = null);

    Task LogAndSaveAsync(
        string actorEmail,
        string action,
        string entityName,
        string entityId,
        string? details = null,
        CancellationToken cancellationToken = default);
}
