using API.Data;
using API.DTOs;
using API.Enteties;
using API.Extensions;
using API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    public class BasketController(StoreContext context, PaymentsService paymentsService) : BaseApiController
    {
        private const string CookieName = "basketId";

        [HttpGet]
        public async Task<ActionResult<BasketDto>> GetBasket()
        {
            var basket = await RetrieveBasket();
            await ResetPaidBasket(basket);
            return basket == null
                ? Ok(new BasketDto { BasketId = string.Empty })
                : Ok(basket.ToDto());
        }

        [HttpPost]
        public async Task<ActionResult<BasketDto>> AddItem(int productId, int quantity = 1)
        {
            if (quantity <= 0) return BadRequest("Quantity must be greater than zero.");

            var product = await context.Products.FindAsync(productId);
            if (product == null) return NotFound();
            if (!product.IsActive) return BadRequest("This product is no longer available.");

            var basket = await RetrieveBasket();
            await ResetPaidBasket(basket);
            var isNewBasket = basket == null;
            if (basket == null)
            {
                basket = new Basket();
                context.Baskets.Add(basket);
            }

            var currentQuantity = basket.Items.FirstOrDefault(item => item.ProductId == productId)?.Quantity ?? 0;
            if (quantity > product.Quantity - currentQuantity)
                return BadRequest("Requested quantity exceeds available stock.");

            basket.AddItem(product, quantity);
            await context.SaveChangesAsync();

            if (isNewBasket)
            {
                Response.Cookies.Append(CookieName, basket.BasketId, new CookieOptions
                {
                    HttpOnly = true,
                    Secure = Request.IsHttps,
                    SameSite = SameSiteMode.Lax,
                    IsEssential = true,
                    Expires = DateTimeOffset.UtcNow.AddDays(30)
                });
            }

            return CreatedAtAction(nameof(GetBasket), basket.ToDto());
        }

        [HttpDelete]
        public async Task<IActionResult> RemoveItem(int productId, int quantity = 1)
        {
            if (quantity <= 0) return BadRequest("Quantity must be greater than zero.");

            var basket = await RetrieveBasket();
            await ResetPaidBasket(basket);
            if (basket == null) return NoContent();

            basket.RemoveItem(productId, quantity);
            await context.SaveChangesAsync();
            return NoContent();
        }

        private async Task ResetPaidBasket(Basket? basket)
        {
            if (string.IsNullOrWhiteSpace(basket?.PaymentIntentId) ||
                !await paymentsService.IsPaymentIntentSucceeded(basket.PaymentIntentId)) return;

            var orderExists = await context.Orders.AnyAsync(
                order => order.PaymentIntentId == basket.PaymentIntentId);
            if (!orderExists) return;

            basket.Items.Clear();
            basket.PaymentIntentId = null;
            basket.ClientSecret = null;
            await context.SaveChangesAsync();
        }

        private async Task<Basket?> RetrieveBasket()
        {
            var basketId = Request.Cookies[CookieName];
            if (string.IsNullOrWhiteSpace(basketId)) return null;

            return await context.Baskets
                .Include(basket => basket.Items)
                .ThenInclude(item => item.Product)
                .FirstOrDefaultAsync(basket => basket.BasketId == basketId);
        }
    }
}
