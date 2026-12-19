using API.RequestHelpers;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Options;

namespace API.Services;

public class ImageService : IImageService
{
    private const long MaxFileSizeBytes = 5 * 1024 * 1024;
    private static readonly HashSet<string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/jpeg", "image/png", "image/webp"
    };

    private readonly Cloudinary? _cloudinary;
    private readonly string _folder;

    public ImageService(IOptions<CloudinarySettings> config)
    {
        var settings = config.Value;
        _folder = string.IsNullOrWhiteSpace(settings.Folder) ? "ecommerce/products" : settings.Folder;

        if (!string.IsNullOrWhiteSpace(settings.CloudName) &&
            !string.IsNullOrWhiteSpace(settings.ApiKey) &&
            !string.IsNullOrWhiteSpace(settings.ApiSecret))
        {
            _cloudinary = new Cloudinary(new Account(settings.CloudName, settings.ApiKey, settings.ApiSecret));
        }
    }

    public async Task<ImageUploadResult> AddImageAsync(IFormFile file, CancellationToken cancellationToken = default)
    {
        if (_cloudinary == null) return UploadError("Product image storage is not configured.");
        if (file.Length == 0) return UploadError("Select a non-empty image file.");
        if (file.Length > MaxFileSizeBytes) return UploadError("Product images must be 5 MB or smaller.");
        if (!AllowedContentTypes.Contains(file.ContentType)) return UploadError("Only JPEG, PNG, and WebP images are supported.");

        await using var stream = file.OpenReadStream();
        return await _cloudinary.UploadAsync(new ImageUploadParams
        {
            File = new FileDescription(file.FileName, stream),
            Folder = _folder,
            UseFilename = true,
            UniqueFilename = true
        }, cancellationToken);
    }

    public async Task<DeletionResult> DeleteImageAsync(string publicId, CancellationToken cancellationToken = default)
    {
        if (_cloudinary == null)
            return new DeletionResult { Error = new Error { Message = "Product image storage is not configured." } };

        return await _cloudinary.DestroyAsync(new DeletionParams(publicId)).WaitAsync(cancellationToken);
    }

    private static ImageUploadResult UploadError(string message) =>
        new() { Error = new Error { Message = message } };
}
