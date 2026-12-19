using System.Text.Json;
using API.Data;
using API.DTOs;
using API.Enteties;
using API.Extensions;
using API.Filters;
using API.RequestHelpers;
using API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController(
        StoreContext context,
        IImageService imageService) : ControllerBase
    {
        [HttpGet]
        public async Task<ActionResult<List<Product>>> GetProducts(
            [FromQuery] ProductParams productParams, CancellationToken cancellationToken)
        {
            var query = context.Products.AsNoTracking();

            if (!productParams.IncludeInactive || !User.IsInRole("Admin"))
                query = query.Where(product => product.IsActive);

            query = query
                .Search(productParams.SearchTerm)
                .Filter(productParams.Brands, productParams.Types)
                .Sort(productParams.OrderBy);

            var totalCount = await query.CountAsync(cancellationToken);
            var offset = (long)(productParams.PageNumber - 1) * productParams.PageSize;
            var products = offset >= totalCount
                ? new List<Product>()
                : await query.Skip((int)offset).Take(productParams.PageSize).ToListAsync(cancellationToken);

            var pagination = new PaginationMetadata(productParams.PageNumber, productParams.PageSize, totalCount);
            Response.Headers["Pagination"] = JsonSerializer.Serialize(pagination, JsonSerializerOptions.Web);
            Response.Headers.Append("Access-Control-Expose-Headers", "Pagination");

            return Ok(products);
        }

        [HttpGet("filters")]
        public async Task<IActionResult> GetFilters(CancellationToken cancellationToken)
        {
            var brands = await context.Products
                .Where(product => product.IsActive)
                .Select(product => product.Brand)
                .Distinct()
                .OrderBy(brand => brand)
                .ToListAsync(cancellationToken);

            var types = await context.Products
                .Where(product => product.IsActive)
                .Select(product => product.Type)
                .Distinct()
                .OrderBy(type => type)
                .ToListAsync(cancellationToken);

            return Ok(new { brands, types });
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<Product>> GetProduct(int id)
        {
             var product = await context.Products.FirstOrDefaultAsync(p =>
                p.Id == id && (p.IsActive || User.IsInRole("Admin")));
            
            if (product == null) return NotFound("Product not found");
            return Ok(product);
        }

        [Authorize(Roles = "Admin")]
        [AuditLog("ProductCreated", "Product", Details = "{productDto.Name}")]
        [HttpPost]
        public async Task<ActionResult<Product>> CreateProduct(
            [FromForm] CreateProductDto productDto, CancellationToken cancellationToken)
        {
            var uploadResult = await imageService.AddImageAsync(productDto.File, cancellationToken);
            if (uploadResult.Error != null) return BadRequest(uploadResult.Error.Message);

            var product = new Product
            {
                Name = productDto.Name.Trim(),
                Description = productDto.Description.Trim(),
                Price = productDto.Price,
                PictureUrl = uploadResult.SecureUrl.AbsoluteUri,
                PublicId = uploadResult.PublicId,
                Type = productDto.Type.Trim(),
                Brand = productDto.Brand.Trim(),
                Quantity = productDto.Quantity
            };

            context.Products.Add(product);
            var saved = await context.SaveChangesAsync(cancellationToken) > 0;
            if (!saved)
            {
                await imageService.DeleteImageAsync(uploadResult.PublicId, cancellationToken);
                return BadRequest("Problem creating the product.");
            }

            return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
        }

        [Authorize(Roles = "Admin")]
        [AuditLog("ProductUpdated", "Product", Details = "{productDto.Name}")]
        [HttpPut("{id:int}")]
        public async Task<ActionResult> UpdateProduct(
            int id, [FromForm] UpdateProductDto productDto, CancellationToken cancellationToken)
        {
            var product = await context.Products.FindAsync([id], cancellationToken);
            if (product == null) return NotFound("Product not found");

            var previousPublicId = product.PublicId;
            string? uploadedPublicId = null;

            if (productDto.File != null)
            {
                var uploadResult = await imageService.AddImageAsync(productDto.File, cancellationToken);
                if (uploadResult.Error != null) return BadRequest(uploadResult.Error.Message);

                uploadedPublicId = uploadResult.PublicId;
                product.PictureUrl = uploadResult.SecureUrl.AbsoluteUri;
                product.PublicId = uploadResult.PublicId;
            }

            product.Name = productDto.Name.Trim();
            product.Description = productDto.Description.Trim();
            product.Price = productDto.Price;
            product.Type = productDto.Type.Trim();
            product.Brand = productDto.Brand.Trim();
            product.Quantity = productDto.Quantity;

            try
            {
                await context.SaveChangesAsync(cancellationToken);
            }
            catch
            {
                if (uploadedPublicId != null)
                    await imageService.DeleteImageAsync(uploadedPublicId, CancellationToken.None);

                throw;
            }

            if (uploadedPublicId != null && !string.IsNullOrWhiteSpace(previousPublicId))
                await imageService.DeleteImageAsync(previousPublicId, cancellationToken);

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [AuditLog("ProductDeactivated", "Product")]
        [HttpDelete("{id:int}")]
        public async Task<ActionResult> DeleteProduct(int id, CancellationToken cancellationToken)
        {
            var product = await context.Products.FindAsync([id], cancellationToken);
            if (product == null) return NotFound("Product not found");
            if (!product.IsActive) return NoContent();

            product.IsActive = false;
            product.DeletedAt = DateTime.UtcNow;

            var basketItems = await context.Set<BasketItem>()
                .Where(item => item.ProductId == id)
                .ToListAsync(cancellationToken);
            context.Set<BasketItem>().RemoveRange(basketItems);

            HttpContext.SetAuditDetails(product.Name);
            var saved = await context.SaveChangesAsync(cancellationToken) > 0;
            if (!saved) return BadRequest("Problem deactivating the product.");

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [AuditLog("ProductRestored", "Product")]
        [HttpPost("{id:int}/restore")]
        public async Task<ActionResult> RestoreProduct(int id, CancellationToken cancellationToken)
        {
            var product = await context.Products.FindAsync([id], cancellationToken);
            if (product == null) return NotFound("Product not found");

            product.IsActive = true;
            product.DeletedAt = null;
            HttpContext.SetAuditDetails(product.Name);
            await context.SaveChangesAsync(cancellationToken);

            return NoContent();
        }
    }
}