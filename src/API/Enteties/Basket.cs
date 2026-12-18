namespace API.Enteties
{
    public class Basket
    {
       public int Id { get; set; }
        public string BasketId { get; set; } = Guid.NewGuid().ToString();
        public string? PaymentIntentId { get; set; }
        public string? ClientSecret { get; set; }
        public List<BasketItem> Items { get; set; } = [];   
        public void AddItem(Product product, int quantity)
        {
            ArgumentOutOfRangeException.ThrowIfNegativeOrZero(quantity);
            var item = Items.FirstOrDefault(item => item.ProductId == product.Id);

            if (item == null)
                Items.Add(new BasketItem { Product = product, ProductId = product.Id, Quantity = quantity });
            else
                item.Quantity += quantity;
        }

        public void RemoveItem(int productId, int quantity)
        {
            ArgumentOutOfRangeException.ThrowIfNegativeOrZero(quantity);
            var item = Items.FirstOrDefault(item => item.ProductId == productId);
            if (item == null) return;

            if (quantity >= item.Quantity)
                Items.Remove(item);
            else
                item.Quantity -= quantity;
        }
    }
}
