using API.Enteties;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public class StoreContext(DbContextOptions<StoreContext> options) : DbContext(options)
    {
        public DbSet<Product> Products => Set<Product>();
        public DbSet<Basket> Baskets => Set<Basket>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Basket>().HasIndex(basket => basket.BasketId).IsUnique();
            modelBuilder.Entity<Basket>()
                .HasMany(basket => basket.Items)
                .WithOne(item => item.Basket)
                .HasForeignKey(item => item.BasketId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<BasketItem>()
                .HasOne(item => item.Product)
                .WithMany()
                .HasForeignKey(item => item.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<BasketItem>()
                .HasIndex(item => new { item.BasketId, item.ProductId })
                .IsUnique();
        }
    }
}
