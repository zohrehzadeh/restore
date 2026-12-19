using API.Data;
using API.DTOs;
using API.Enteties.OrderAggregate;
using API.Extensions;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stripe;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PaymentsController(
        PaymentsService paymentsService,
        StoreContext context,
        IConfiguration config,
        ILogger<PaymentsController> logger) : BaseApiController
    {
        [HttpPost]
        public async Task<ActionResult<BasketDto>> CreateOrUpdatePaymentIntent()
        {
            var basketId = Request.Cookies["basketId"];

            if (string.IsNullOrWhiteSpace(basketId))
                return BadRequest("Basket not found.");

            var basket = await context.Baskets
                .Include(basket => basket.Items)
                .ThenInclude(item => item.Product)
                .FirstOrDefaultAsync(basket => basket.BasketId == basketId);

            if (basket == null || basket.Items.Count == 0)
                return BadRequest("Your basket is empty.");

            if (basket.Items.Any(item =>
                item.Quantity <= 0 ||
                item.Quantity > item.Product.Quantity))
                return BadRequest("One or more basket items are unavailable.");

            var intent = await paymentsService.CreateOrUpdatePaymentIntent(basket);

            basket.PaymentIntentId = intent.Id;
            basket.ClientSecret = intent.ClientSecret;

            if (context.ChangeTracker.HasChanges())
                await context.SaveChangesAsync();

            return Ok(basket.ToDto());
        }

        [AllowAnonymous]
        [HttpPost("webhook")]
        public async Task<IActionResult> StripeWebhook()
        {
            var json = await new StreamReader(Request.Body).ReadToEndAsync();
            var webhookSecret = config["StripeSettings:WhSecret"];

            if (string.IsNullOrWhiteSpace(webhookSecret))
            {
                logger.LogError("Stripe webhook signing secret is not configured.");
                return StatusCode(500, "Stripe webhook signing secret is not configured.");
            }

            Event stripeEvent;
            try
            {
                stripeEvent = EventUtility.ConstructEvent(
                    json,
                    Request.Headers["Stripe-Signature"].ToString(),
                    webhookSecret);
            }
            catch (StripeException ex)
            {
                logger.LogWarning(ex, "Stripe webhook signature verification failed.");
                return BadRequest("Invalid Stripe webhook signature.");
            }

            if (stripeEvent.Data.Object is not PaymentIntent intent)
                return Ok();

            switch (stripeEvent.Type)
            {
                case "payment_intent.succeeded":
                    await HandlePaymentSucceeded(intent);
                    break;
                case "payment_intent.payment_failed":
                case "payment_intent.canceled":
                    await HandlePaymentFailed(intent);
                    break;
            }

            return Ok();
        }

        [HttpPost("{paymentIntentId}/synchronize")]
        public async Task<ActionResult<BasketDto>> SynchronizePaymentIntent(string paymentIntentId)
        {
            var basketId = Request.Cookies["basketId"];

            if (string.IsNullOrWhiteSpace(basketId))
                return BadRequest("Basket not found.");

            var basket = await context.Baskets
                .Include(basket => basket.Items)
                .ThenInclude(item => item.Product)
                .FirstOrDefaultAsync(basket => basket.BasketId == basketId);

            if (basket == null || basket.PaymentIntentId != paymentIntentId)
                return BadRequest("The payment does not belong to this basket.");

            var intent = await paymentsService.GetPaymentIntent(paymentIntentId);
            if (intent == null) return BadRequest("Payment intent could not be verified.");

            if (intent.Status == "succeeded")
            {
                var orderFound = await HandlePaymentSucceeded(intent);
                if (!orderFound)
                    return Conflict("Payment succeeded, but the matching order was not found. Create the order before confirming payment.");
            }
            else if (intent.Status == "canceled")
            {
                await HandlePaymentFailed(intent);
            }
            else
            {
                basket.ClientSecret = intent.ClientSecret;
            }

            if (context.ChangeTracker.HasChanges())
                await context.SaveChangesAsync();

            return Ok(basket.ToDto());
        }

        private async Task<bool> HandlePaymentSucceeded(PaymentIntent intent)
        {
            var order = await context.Orders
                .FirstOrDefaultAsync(order => order.PaymentIntentId == intent.Id);

            if (order == null)
            {
                logger.LogWarning("Payment intent {PaymentIntentId} succeeded without a matching order.", intent.Id);
                return false;
            }

            order.OrderStatus = order.GetTotal() == intent.Amount
                ? OrderStatus.PaymentReceived
                : OrderStatus.PaymentMismatch;

            var basket = await context.Baskets
                .Include(basket => basket.Items)
                .FirstOrDefaultAsync(basket => basket.PaymentIntentId == intent.Id);

            if (basket != null)
            {
                basket.Items.Clear();
                basket.PaymentIntentId = null;
                basket.ClientSecret = null;
            }

            await context.SaveChangesAsync();
            return true;
        }

        private async Task<bool> HandlePaymentFailed(PaymentIntent intent)
        {
            var order = await context.Orders
                .AsNoTracking()
                .Include(order => order.OrderItems)
                .FirstOrDefaultAsync(order => order.PaymentIntentId == intent.Id);

            if (order == null)
            {
                logger.LogWarning("Payment intent {PaymentIntentId} failed without a matching order.", intent.Id);
                return false;
            }

            if (order.OrderStatus != OrderStatus.Pending)
                return true;

            return await context.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
            {
                await using var transaction = await context.Database.BeginTransactionAsync();

                var transitioned = await context.Orders
                    .Where(existing => existing.Id == order.Id && existing.OrderStatus == OrderStatus.Pending)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(existing => existing.OrderStatus, OrderStatus.PaymentFailed)
                        .SetProperty(existing => existing.InventoryRestored, true));

                if (transitioned == 0) return true;

                var productQuantities = order.OrderItems
                    .GroupBy(item => item.ItemOrdered.ProductId)
                    .ToDictionary(group => group.Key, group => group.Sum(item => item.Quantity));

                var products = await context.Products
                    .Where(product => productQuantities.Keys.Contains(product.Id))
                    .ToListAsync();

                foreach (var product in products)
                    product.Quantity += productQuantities[product.Id];

                await context.SaveChangesAsync();
                await transaction.CommitAsync();
                return true;
            });
        }
    }
}
