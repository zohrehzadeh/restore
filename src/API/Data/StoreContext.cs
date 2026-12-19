using API.Enteties;
using API.Enteties.OrderAggregate;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public class StoreContext(DbContextOptions<StoreContext> options) : IdentityDbContext<User>(options)
    {
        public required DbSet<Product> Products { get; set; }
        public required DbSet<Basket> Baskets { get; set; }
        public required DbSet<Order> Orders { get; set; }
        public required DbSet<AuditLog> AuditLogs { get; set; }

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
            modelBuilder.Entity<User>().HasIndex(user => user.Email).IsUnique();
            modelBuilder.Entity<Order>().HasIndex(order => order.PaymentIntentId).IsUnique();
            modelBuilder.Entity<Order>().HasIndex(order => order.BuyerEmail);
            modelBuilder.Entity<Product>().HasIndex(product => product.IsActive);
            modelBuilder.Entity<AuditLog>().HasIndex(log => log.CreatedAt);
            modelBuilder.Entity<AuditLog>().HasIndex(log => new { log.EntityName, log.EntityId });
            modelBuilder.Entity<Order>()
                .HasMany(order => order.OrderItems)
                .WithOne()
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<IdentityRole>()
            .HasData(
                new IdentityRole { Id = "e069461a-10cf-4abf-9930-d070b2a7e40f", ConcurrencyStamp = "Member", Name = "Member", NormalizedName = "MEMBER" },
                new IdentityRole { Id = "ed2e9149-fa53-484c-a93f-bd33f9e9cfc6", ConcurrencyStamp = "Admin", Name = "Admin", NormalizedName = "ADMIN" }
            );
        }
    }
}
