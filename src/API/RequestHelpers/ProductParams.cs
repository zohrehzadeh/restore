using System.ComponentModel.DataAnnotations;

namespace API.RequestHelpers
{
    public class ProductParams
    {
        [StringLength(30)]
        public string? OrderBy { get; set; } = "name";

        [StringLength(200)]
        public string? SearchTerm { get; set; }

        [StringLength(1000)]
        public string? Brands { get; set; }

        [StringLength(1000)]
        public string? Types { get; set; }

        [Range(1, int.MaxValue)]
        public int PageNumber { get; set; } = 1;

        [Range(1, 50)]
        public int PageSize { get; set; } = 8;

        public bool IncludeInactive { get; set; }
    }
}
