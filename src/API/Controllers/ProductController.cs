using System.Text.Json;
using API.Data;
using API.Enteties;
using API.Extensions;
using API.RequestHelpers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController(StoreContext context) : ControllerBase
    {
        [HttpGet]
        public async Task<ActionResult<List<Product>>> GetProducts(
            [FromQuery] ProductParams productParams, CancellationToken cancellationToken)
        {
            var query = context.Products
                .AsNoTracking()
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
                .Select(product => product.Brand)
                .Distinct()
                .OrderBy(brand => brand)
                .ToListAsync(cancellationToken);

            var types = await context.Products
                .Select(product => product.Type)
                .Distinct()
                .OrderBy(type => type)
                .ToListAsync(cancellationToken);

            return Ok(new { brands, types });
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<Product>> GetProduct(int id)
        {
             var product = await context.Products.FirstOrDefaultAsync(p => p.Id == id);
            
            if (product == null) return NotFound("Product not found");
            return Ok(product);
        }
    }
}