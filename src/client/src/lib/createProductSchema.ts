import { z } from 'zod';

const productImage = z.instanceof(File)
    .refine(file => file.size > 0, 'A product image is required.')
    .refine(file => file.size <= 5 * 1024 * 1024, 'Product images must be 5 MB or smaller.')
    .refine(
        file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
        'Only JPEG, PNG, and WebP images are supported.'
    );

export const createProductSchema = z.object({
    name: z.string().trim().min(2, 'Product name must be at least 2 characters.').max(100),
    description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(2000),
    price: z.coerce.number().int().min(100, 'Price must be at least $1.00.'),
    type: z.string().trim().min(1, 'Type is required.'),
    brand: z.string().trim().min(1, 'Brand is required.'),
    quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative.'),
    pictureUrl: z.string().optional(),
    file: productImage.optional()
}).superRefine((data, context) => {
    if (!data.pictureUrl && !data.file) {
        context.addIssue({
            code: 'custom',
            path: ['file'],
            message: 'Please provide a product image.'
        });
    }
});

export type CreateProductSchema = z.infer<typeof createProductSchema>;
