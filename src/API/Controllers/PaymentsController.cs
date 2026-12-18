using API.Data;
using API.DTOs;
using API.Extensions;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PaymentsController(
        PaymentsService paymentsService,
        StoreContext context) : BaseApiController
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
                basket.Items.Clear();
                basket.PaymentIntentId = null;
                basket.ClientSecret = null;
            }
            else
            {
                basket.ClientSecret = intent.ClientSecret;
            }

            if (context.ChangeTracker.HasChanges())
                await context.SaveChangesAsync();

            return Ok(basket.ToDto());
        }
    }
}