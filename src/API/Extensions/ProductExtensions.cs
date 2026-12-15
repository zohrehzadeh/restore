using API.Enteties;
using Microsoft.EntityFrameworkCore;

namespace API.Extensions
{
    public static class ProductExtensions
    {
        public static IQueryable<Product> Search(this IQueryable<Product> query, string? searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm)) return query;

            var term = searchTerm.Trim().ToLowerInvariant();
            return query.Where(product => product.Name.ToLower().Contains(term));
        }

        public static IQueryable<Product> Filter(this IQueryable<Product> query, string? brands, string? types)
        {
            var selectedBrands = ParseSelections(brands);
            var selectedTypes = ParseSelections(types);

            if (selectedBrands.Length > 0)
                query = query.Where(product => selectedBrands.Contains(product.Brand));
            if (selectedTypes.Length > 0)
                query = query.Where(product => selectedTypes.Contains(product.Type));

            return query;
        }

        public static IOrderedQueryable<Product> Sort(this IQueryable<Product> query, string? orderBy)
        {
            return orderBy?.Trim().ToLowerInvariant() switch
            {
                "price" => query.OrderBy(product => product.Price).ThenBy(product => product.Id),
                "pricedesc" => query.OrderByDescending(product => product.Price).ThenBy(product => product.Id),
                _ => query.OrderBy(product => product.Name).ThenBy(product => product.Id)
            };
        }

        private static string[] ParseSelections(string? selections) =>
            selections?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Distinct().ToArray() ?? [];
    }
}
