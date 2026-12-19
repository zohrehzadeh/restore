using System.Reflection;
using System.Text.RegularExpressions;
using API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace API.Filters;

[AttributeUsage(AttributeTargets.Method)]
public sealed class AuditLogAttribute(string action, string entityName) : Attribute, IAsyncActionFilter
{
    internal const string ActionItemKey = "AuditLog.Action";
    internal const string DetailsItemKey = "AuditLog.Details";

    public string EntityIdRouteKey { get; set; } = "id";
    public string? Details { get; set; }

    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var actionArguments = context.ActionArguments.ToDictionary(pair => pair.Key, pair => pair.Value);
        var executedContext = await next();

        if (executedContext.Exception != null || !IsSuccessful(executedContext.Result)) return;

        var auditService = executedContext.HttpContext.RequestServices
            .GetRequiredService<IAuditService>();
        var actor = executedContext.HttpContext.User.Identity?.Name ?? "unknown";
        var auditAction = executedContext.HttpContext.Items[ActionItemKey] as string ?? action;
        var details = FormatDetails(Details, actionArguments);
        var dynamicDetails = executedContext.HttpContext.Items[DetailsItemKey] as string;

        if (!string.IsNullOrWhiteSpace(dynamicDetails))
        {
            details = string.IsNullOrWhiteSpace(details)
                ? dynamicDetails
                : $"{details}; {dynamicDetails}";
        }

        await auditService.LogAndSaveAsync(
            actor,
            auditAction,
            entityName,
            ResolveEntityId(executedContext, actionArguments),
            details,
            executedContext.HttpContext.RequestAborted);
    }

    private string ResolveEntityId(ActionExecutedContext context, IReadOnlyDictionary<string, object?> actionArguments)
    {
        if (context.RouteData.Values.TryGetValue(EntityIdRouteKey, out var routeValue) && routeValue != null)
            return routeValue.ToString() ?? string.Empty;

        if (actionArguments.TryGetValue(EntityIdRouteKey, out var argumentValue) && argumentValue != null)
            return argumentValue.ToString() ?? string.Empty;

        if (context.Result is ObjectResult { Value: not null } objectResult)
        {
            var id = GetPropertyValue(objectResult.Value, "Id");
            if (id != null) return id.ToString() ?? string.Empty;
        }

        return string.Empty;
    }

    private static string? FormatDetails(string? template, IReadOnlyDictionary<string, object?> actionArguments)
    {
        if (string.IsNullOrWhiteSpace(template)) return null;

        return Regex.Replace(template, @"\{([A-Za-z0-9_.]+)\}", match =>
        {
            var value = ResolvePath(actionArguments, match.Groups[1].Value);
            return value?.ToString() ?? string.Empty;
        });
    }

    private static object? ResolvePath(IReadOnlyDictionary<string, object?> actionArguments, string path)
    {
        var parts = path.Split('.', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length == 0 || !actionArguments.TryGetValue(parts[0], out var value)) return null;

        foreach (var part in parts.Skip(1))
            value = GetPropertyValue(value, part);

        return value;
    }

    private static object? GetPropertyValue(object? value, string propertyName)
    {
        if (value == null) return null;

        return value.GetType()
            .GetProperty(propertyName, BindingFlags.Instance | BindingFlags.Public | BindingFlags.IgnoreCase)
            ?.GetValue(value);
    }

    private static bool IsSuccessful(IActionResult? result) => result switch
    {
        null => false,
        ForbidResult => false,
        ChallengeResult => false,
        ObjectResult objectResult => IsSuccessStatusCode(objectResult.StatusCode),
        StatusCodeResult statusCodeResult => IsSuccessStatusCode(statusCodeResult.StatusCode),
        FileResult => true,
        EmptyResult => true,
        _ => true
    };

    private static bool IsSuccessStatusCode(int? statusCode) =>
        !statusCode.HasValue || statusCode.Value is >= 200 and <= 299;
}
