namespace API.Enteties
{
    public class Product
    {
        public int Id { get; set; }
        public required string Name { get; set; }
        public required string Description { get; set; }
        public long Price { get; set; }
        public required string PictureUrl { get; set; }
        public required string Type { get; set; }
        public required string Brand { get; set; }
        public int Quantity { get; set; }
        public string? PublicId { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime? DeletedAt { get; set; }
    }
}