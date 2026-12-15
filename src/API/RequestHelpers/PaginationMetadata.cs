namespace API.RequestHelpers
{
    public record PaginationMetadata(int CurrentPage, int PageSize, int TotalCount)
    {
        public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
    }
}
