using CloudinaryDotNet.Actions;

namespace API.Services;

public interface IImageService
{
    Task<ImageUploadResult> AddImageAsync(IFormFile file, CancellationToken cancellationToken = default);
    Task<DeletionResult> DeleteImageAsync(string publicId, CancellationToken cancellationToken = default);
}
