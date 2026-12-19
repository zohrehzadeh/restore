using API.Data;
using API.Enteties.OrderAggregate;
using API.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

[Authorize(Roles = "Admin")]
[Route("api/admin")]
public class AdminDashboardController(StoreContext context) : BaseApiController
{
    private static readonly OrderStatus[] RevenueStatuses =
    [
        OrderStatus.PaymentReceived,
        OrderStatus.Processing,
        OrderStatus.Shipped,
        OrderStatus.Delivered
    ];

    [HttpGet("dashboard")]
    public async Task<ActionResult> GetDashboard(CancellationToken cancellationToken)
    {
        var statusCounts = (await context.Orders
            .GroupBy(order => order.OrderStatus)
            .Select(group => new { Status = group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken))
            .Select(group => new { status = group.Status.ToString(), count = group.Count })
            .ToList();

        var revenue = await context.Orders
            .Where(order => RevenueStatuses.Contains(order.OrderStatus))
            .Select(order => (long?)(order.Subtotal + order.DeliveryFee - order.Discount))
            .SumAsync(cancellationToken) ?? 0;

        var lowStockProducts = await context.Products
            .AsNoTracking()
            .Where(product => product.IsActive && product.Quantity <= 5)
            .OrderBy(product => product.Quantity)
            .Take(10)
            .Select(product => new { product.Id, product.Name, product.Quantity, product.PictureUrl })
            .ToListAsync(cancellationToken);

        var recentOrders = await context.Orders
            .ProjectToDto()
            .OrderByDescending(order => order.OrderDate)
            .Take(8)
            .ToListAsync(cancellationToken);

        var inactiveProductCount = await context.Products
            .CountAsync(product => !product.IsActive, cancellationToken);

        return Ok(new
        {
            revenue,
            statusCounts,
            lowStockProducts,
            recentOrders,
            inactiveProductCount,
            paymentMismatchCount = statusCounts.FirstOrDefault(item => item.status == nameof(OrderStatus.PaymentMismatch))?.count ?? 0,
            paymentFailedCount = statusCounts.FirstOrDefault(item => item.status == nameof(OrderStatus.PaymentFailed))?.count ?? 0
        });
    }

    [HttpGet("audit")]
    public async Task<ActionResult> GetAuditLog([FromQuery] int take, CancellationToken cancellationToken)
    {
        take = Math.Clamp(take == 0 ? 100 : take, 1, 200);
        var logs = await context.AuditLogs
            .AsNoTracking()
            .OrderByDescending(log => log.CreatedAt)
            .Take(take)
            .ToListAsync(cancellationToken);

        return Ok(logs);
    }
}
