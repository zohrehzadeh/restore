using API.DTOs;
using API.Enteties.OrderAggregate;
using Microsoft.EntityFrameworkCore;

namespace API.Extensions
{
    public static class OrderExtensions
    {
        public static IQueryable<OrderDto> ProjectToDto(this IQueryable<Order> query)
        {
            return query.Select(order => new OrderDto
            {
                Id = order.Id,
                BuyerEmail = order.BuyerEmail,
                OrderDate = order.OrderDate,
                ShippingAddress = order.ShippingAddress,
                PaymentSummary = order.PaymentSummary,
                Subtotal = order.Subtotal,
                DeliveryFee = order.DeliveryFee,
                Discount = order.Discount,
                Total = order.Subtotal + order.DeliveryFee - order.Discount,
                OrderStatus = order.OrderStatus == OrderStatus.Pending
                    ? nameof(OrderStatus.Pending)
                    : order.OrderStatus == OrderStatus.PaymentReceived
                        ? nameof(OrderStatus.PaymentReceived)
                        : order.OrderStatus == OrderStatus.PaymentFailed
                            ? nameof(OrderStatus.PaymentFailed)
                            : order.OrderStatus == OrderStatus.PaymentMismatch
                                ? nameof(OrderStatus.PaymentMismatch)
                                : order.OrderStatus == OrderStatus.Processing
                                    ? nameof(OrderStatus.Processing)
                                    : order.OrderStatus == OrderStatus.Shipped
                                        ? nameof(OrderStatus.Shipped)
                                        : order.OrderStatus == OrderStatus.Delivered
                                            ? nameof(OrderStatus.Delivered)
                                            : order.OrderStatus == OrderStatus.Cancelled
                                                ? nameof(OrderStatus.Cancelled)
                                                : nameof(OrderStatus.Refunded),
                OrderItems = order.OrderItems.Select(item => new OrderItemDto
                {
                    ProductId = item.ItemOrdered.ProductId,
                    Name = item.ItemOrdered.Name,
                    PictureUrl = item.ItemOrdered.PictureUrl,
                    Price = item.Price,
                    Quantity = item.Quantity
                }).ToList()
            }).AsNoTracking();
        }

        public static OrderDto ToDto(this Order order)
        {
            return new OrderDto
            {
                Id = order.Id,
                BuyerEmail = order.BuyerEmail,
                OrderDate = order.OrderDate,
                ShippingAddress = order.ShippingAddress,
                PaymentSummary = order.PaymentSummary,
                Subtotal = order.Subtotal,
                DeliveryFee = order.DeliveryFee,
                Discount = order.Discount,
                Total = order.GetTotal(),
                OrderStatus = order.OrderStatus.ToString(),
                OrderItems = [.. order.OrderItems.Select(item => new OrderItemDto
                {
                    ProductId = item.ItemOrdered.ProductId,
                    Name = item.ItemOrdered.Name,
                    PictureUrl = item.ItemOrdered.PictureUrl,
                    Price = item.Price,
                    Quantity = item.Quantity
                })]
            };
        }
    }
}
