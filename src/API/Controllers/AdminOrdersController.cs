using API.Data;
using API.DTOs;
using API.Enteties.OrderAggregate;
using API.Extensions;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StripeException = Stripe.StripeException;

namespace API.Controllers;

[Authorize(Roles = "Admin")]
[Route("api/admin/orders")]
public class AdminOrdersController(
    StoreContext context,
    PaymentsService paymentsService,
    IAuditService auditService) : BaseApiController
{
    private static readonly OrderStatus[] RefundableStatuses =
    [
        OrderStatus.PaymentReceived,
        OrderStatus.PaymentMismatch,
        OrderStatus.Processing,
        OrderStatus.Shipped,
        OrderStatus.Delivered
    ];

    [HttpGet]
    public async Task<ActionResult<List<OrderDto>>> GetOrders(
        [FromQuery] OrderStatus? status,
        [FromQuery] int take = 100,
        CancellationToken cancellationToken = default)
    {
        take = Math.Clamp(take, 1, 200);
        var query = context.Orders.AsQueryable();
        if (status.HasValue) query = query.Where(order => order.OrderStatus == status.Value);

        return await query
            .OrderByDescending(order => order.OrderDate)
            .Take(take)
            .ProjectToDto()
            .ToListAsync(cancellationToken);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDto>> GetOrder(int id, CancellationToken cancellationToken)
    {
        var order = await context.Orders
            .ProjectToDto()
            .FirstOrDefaultAsync(order => order.Id == id, cancellationToken);

        return order == null ? NotFound() : Ok(order);
    }

    [HttpPost("{id:int}/status")]
    public async Task<ActionResult<OrderDto>> UpdateStatus(
        int id, UpdateOrderStatusDto statusDto, CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(statusDto.Status)) return BadRequest("Unknown order status.");

        var order = await context.Orders
            .AsNoTracking()
            .Include(order => order.OrderItems)
            .FirstOrDefaultAsync(order => order.Id == id, cancellationToken);
        if (order == null) return NotFound();

        var previousStatus = order.OrderStatus;
        if (!CanTransition(previousStatus, statusDto.Status))
            return BadRequest($"Cannot change an order from {previousStatus} to {statusDto.Status}.");

        var updated = await context.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

            var transitioned = await context.Orders
                .Where(existing => existing.Id == id && existing.OrderStatus == previousStatus)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(existing => existing.OrderStatus, statusDto.Status), cancellationToken);

            if (transitioned == 0)
            {
                await transaction.RollbackAsync(cancellationToken);
                return false;
            }

            if (statusDto.Status == OrderStatus.Cancelled && !order.InventoryRestored)
            {
                await RestoreInventory(order, cancellationToken);
                await context.Orders
                    .Where(existing => existing.Id == id)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(existing => existing.InventoryRestored, true), cancellationToken);
            }

            auditService.Log(User.GetUsername(), "OrderStatusChanged", "Order", order.Id.ToString(),
                $"{previousStatus} -> {statusDto.Status}");
            await context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return true;
        });

        if (!updated) return Conflict("The order status changed while the request was being processed. Refresh and try again.");

        order.OrderStatus = statusDto.Status;
        if (statusDto.Status == OrderStatus.Cancelled) order.InventoryRestored = true;
        return Ok(order.ToDto());
    }

    [HttpPost("{id:int}/refund")]
    public async Task<ActionResult<OrderDto>> RefundOrder(int id, CancellationToken cancellationToken)
    {
        var order = await context.Orders
            .AsNoTracking()
            .Include(order => order.OrderItems)
            .FirstOrDefaultAsync(order => order.Id == id, cancellationToken);
        if (order == null) return NotFound();
        if (!RefundableStatuses.Contains(order.OrderStatus))
            return BadRequest(order.OrderStatus == OrderStatus.Refunded
                ? "This order has already been refunded."
                : "Only a paid, unrefunded order can be refunded.");

        try
        {
            await paymentsService.RefundPaymentIntent(order.PaymentIntentId, $"order-{order.Id}-refund");
        }
        catch (StripeException exception)
        {
            return BadRequest($"Stripe could not refund this order: {exception.Message}");
        }

        var previousStatus = order.OrderStatus;
        var updated = await context.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

            var transitioned = await context.Orders
                .Where(existing => existing.Id == id && RefundableStatuses.Contains(existing.OrderStatus))
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(existing => existing.OrderStatus, OrderStatus.Refunded), cancellationToken);

            if (transitioned == 0)
            {
                await transaction.RollbackAsync(cancellationToken);
                return false;
            }

            var shouldRestoreInventory = previousStatus is OrderStatus.PaymentReceived
                or OrderStatus.PaymentMismatch
                or OrderStatus.Processing;

            if (shouldRestoreInventory && !order.InventoryRestored)
            {
                await RestoreInventory(order, cancellationToken);
                await context.Orders
                    .Where(existing => existing.Id == id)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(existing => existing.InventoryRestored, true), cancellationToken);
            }

            auditService.Log(User.GetUsername(), "OrderRefunded", "Order", order.Id.ToString(),
                $"{previousStatus} -> Refunded");
            await context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return true;
        });

        if (!updated) return Conflict("The order was already updated by another administrator. Refresh before retrying.");

        order.OrderStatus = OrderStatus.Refunded;
        order.InventoryRestored = order.InventoryRestored ||
            previousStatus is OrderStatus.PaymentReceived or OrderStatus.PaymentMismatch or OrderStatus.Processing;
        return Ok(order.ToDto());
    }

    private async Task RestoreInventory(Order order, CancellationToken cancellationToken)
    {
        var quantities = order.OrderItems
            .GroupBy(item => item.ItemOrdered.ProductId)
            .ToDictionary(group => group.Key, group => group.Sum(item => item.Quantity));

        foreach (var (productId, quantity) in quantities)
        {
            await context.Products
                .Where(product => product.Id == productId)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(product => product.Quantity, product => product.Quantity + quantity),
                    cancellationToken);
        }
    }

    private static bool CanTransition(OrderStatus current, OrderStatus target) => (current, target) switch
    {
        (OrderStatus.PaymentReceived, OrderStatus.Processing) => true,
        (OrderStatus.Processing, OrderStatus.Shipped) => true,
        (OrderStatus.Shipped, OrderStatus.Delivered) => true,
        (OrderStatus.Pending, OrderStatus.Cancelled) => true,
        (OrderStatus.PaymentFailed, OrderStatus.Cancelled) => true,
        _ => current == target
    };
}
