using API.Data;
using API.DTOs;
using API.Enteties;
using API.Enteties.OrderAggregate;
using API.Extensions;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [Authorize]
    public class OrdersController(
        StoreContext context,
        PaymentsService paymentsService) : BaseApiController
    {
        private const string CookieName = "basketId";

        [HttpGet]
        public async Task<ActionResult<List<OrderDto>>> GetOrders()
        {
            return await context.Orders
                .ProjectToDto()
                .Where(order => order.BuyerEmail == User.GetUsername())
                .OrderByDescending(order => order.OrderDate)
                .ToListAsync();
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<OrderDto>> GetOrderDetails(int id)
        {
            var order = await context.Orders
                .ProjectToDto()
                .FirstOrDefaultAsync(order =>
                    order.Id == id &&
                    order.BuyerEmail == User.GetUsername());

            return order == null ? NotFound() : Ok(order);
        }

        [HttpPost]
        public async Task<ActionResult<OrderDto>> CreateOrder(CreateOrderDto orderDto)
        {
            var basket = await RetrieveBasket();

            if (basket == null || basket.Items.Count == 0 ||
                string.IsNullOrWhiteSpace(basket.PaymentIntentId))
            {
                return BadRequest("Basket is empty or no payment intent exists.");
            }

            var existingOrder = await context.Orders
                .Include(order => order.OrderItems)
                .FirstOrDefaultAsync(order => order.PaymentIntentId == basket.PaymentIntentId);

            if (existingOrder != null)
                return existingOrder.BuyerEmail == User.GetUsername()
                    ? Ok(existingOrder.ToDto())
                    : Forbid();

            var unavailableItem = basket.Items.FirstOrDefault(item =>
                !item.Product.IsActive || item.Quantity <= 0 || item.Quantity > item.Product.Quantity);

            if (unavailableItem != null)
                return BadRequest($"'{unavailableItem.Product.Name}' is unavailable in the requested quantity.");

            var orderItems = basket.Items.Select(CreateOrderItem).ToList();
            var subtotal = orderItems.Sum(item => item.Price * item.Quantity);
            var deliveryFee = subtotal >= 10000 ? 0 : 500;

            var order = new Order
            {
                BuyerEmail = User.GetUsername(),
                ShippingAddress = orderDto.ShippingAddress,
                OrderItems = orderItems,
                Subtotal = subtotal,
                DeliveryFee = deliveryFee,
                Discount = 0,
                PaymentIntentId = basket.PaymentIntentId,
                PaymentSummary = orderDto.PaymentSummary
            };

            var intent = await paymentsService.GetPaymentIntent(basket.PaymentIntentId);
            if (intent == null || intent.Status == "canceled")
                return BadRequest("The payment intent could not be verified. Restart checkout.");

            if (intent.Amount != order.GetTotal())
                return Conflict("The payment amount does not match the order total. Restart checkout to create a new payment intent.");

            foreach (var item in basket.Items)
                item.Product.Quantity -= item.Quantity;

            context.Orders.Add(order);
            await context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetOrderDetails), new { id = order.Id }, order.ToDto());
        }

        private static OrderItem CreateOrderItem(BasketItem item)
        {
            return new OrderItem
            {
                ItemOrdered = new ProductItemOrdered
                {
                    ProductId = item.ProductId,
                    Name = item.Product.Name,
                    PictureUrl = item.Product.PictureUrl
                },
                Price = item.Product.Price,
                Quantity = item.Quantity
            };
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
