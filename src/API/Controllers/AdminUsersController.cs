using API.Data;
using API.DTOs;
using API.Enteties;
using API.Extensions;
using API.Filters;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

[Authorize(Roles = "Admin")]
[Route("api/admin/users")]
public class AdminUsersController(
    UserManager<User> userManager) : BaseApiController
{
    private static readonly string[] AllowedRoles = ["Admin", "Member"];

    [HttpGet]
    public async Task<ActionResult> GetUsers(CancellationToken cancellationToken)
    {
        var users = await userManager.Users
            .AsNoTracking()
            .OrderBy(user => user.Email)
            .Take(200)
            .ToListAsync(cancellationToken);

        var result = new List<object>();
        foreach (var user in users)
        {
            result.Add(new
            {
                user.Id,
                user.Email,
                user.UserName,
                roles = await userManager.GetRolesAsync(user),
                isLockedOut = user.LockoutEnd.HasValue && user.LockoutEnd.Value > DateTimeOffset.UtcNow,
                user.LockoutEnd
            });
        }

        return Ok(result);
    }

    [AuditLog("UserRolesChanged", "User")]
    [HttpPost("{id}/roles")]
    public async Task<ActionResult> UpdateRoles(string id, UpdateUserRolesDto rolesDto)
    {
        var user = await userManager.FindByIdAsync(id);
        if (user == null) return NotFound();

        var roles = rolesDto.Roles
            .Where(role => AllowedRoles.Contains(role))
            .Distinct()
            .ToList();
        if (!roles.Contains("Member")) roles.Add("Member");

        var currentRoles = await userManager.GetRolesAsync(user);
        var removingAdmin = currentRoles.Contains("Admin") && !roles.Contains("Admin");
        if (removingAdmin && string.Equals(user.Email, User.GetUsername(), StringComparison.OrdinalIgnoreCase))
            return BadRequest("You cannot remove your own admin role.");

        if (removingAdmin && await AdminCount() <= 1)
            return BadRequest("At least one admin account must remain.");

        var rolesToRemove = currentRoles.Except(roles).ToList();
        var rolesToAdd = roles.Except(currentRoles).ToList();

        if (rolesToRemove.Count > 0)
        {
            var removeResult = await userManager.RemoveFromRolesAsync(user, rolesToRemove);
            if (!removeResult.Succeeded) return BadRequest("Could not update user roles.");
        }

        if (rolesToAdd.Count > 0)
        {
            var addResult = await userManager.AddToRolesAsync(user, rolesToAdd);
            if (!addResult.Succeeded) return BadRequest("Could not update user roles.");
        }

        await userManager.UpdateSecurityStampAsync(user);
        HttpContext.SetAuditDetails($"{string.Join(',', currentRoles)} -> {string.Join(',', roles)}");

        return NoContent();
    }

    [AuditLog("UserLockoutChanged", "User")]
    [HttpPost("{id}/lockout")]
    public async Task<ActionResult> UpdateLockout(string id, UpdateUserLockoutDto lockoutDto)
    {
        var user = await userManager.FindByIdAsync(id);
        if (user == null) return NotFound();
        if (string.Equals(user.Email, User.GetUsername(), StringComparison.OrdinalIgnoreCase) && lockoutDto.Locked)
            return BadRequest("You cannot lock your own account.");

        if (lockoutDto.Locked) user.LockoutEnabled = true;

        var result = await userManager.SetLockoutEndDateAsync(user,
            lockoutDto.Locked ? DateTimeOffset.UtcNow.AddYears(100) : null);
        if (!result.Succeeded) return BadRequest("Could not update user lockout state.");

        if (lockoutDto.Locked)
            await userManager.UpdateSecurityStampAsync(user);

        HttpContext.SetAuditAction(lockoutDto.Locked ? "UserLocked" : "UserUnlocked");
        HttpContext.SetAuditDetails(user.Email ?? string.Empty);

        return NoContent();
    }

    private async Task<int> AdminCount()
    {
        var admins = await userManager.GetUsersInRoleAsync("Admin");
        return admins.Count;
    }
}
