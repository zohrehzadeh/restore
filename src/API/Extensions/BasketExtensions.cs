using API.DTOs;
using API.Enteties;

namespace API.Extensions
{
    public static class BasketExtensions
    {
        public static BasketDto ToDto(this Basket basket) => new()
        {
            BasketId = basket.BasketId,
            PaymentIntentId = basket.PaymentIntentId,
            ClientSecret = basket.ClientSecret,
            Items = [.. basket.Items.Select(item => new BasketItemDto
            {
                ProductId = item.ProductId,
                Name = item.Product.Name,
                Price = item.Product.Price,
                PictureUrl = item.Product.PictureUrl,
                Brand = item.Product.Brand,
                Type = item.Product.Type,
                Quantity = item.Quantity
            })]
        };
    }
}
