namespace API.Filters;

public static class AuditLogHttpContextExtensions
{
    public static void SetAuditDetails(this HttpContext httpContext, string details)
    {
        httpContext.Items[AuditLogAttribute.DetailsItemKey] = details;
    }

    public static void SetAuditAction(this HttpContext httpContext, string action)
    {
        httpContext.Items[AuditLogAttribute.ActionItemKey] = action;
    }
}
