import { z } from 'zod';

type ProductValidationMessages = {
    productImageRequired: string;
    productImageSize: string;
    productImageType: string;
    productNameMin: string;
    productDescriptionMin: string;
    productPriceMin: string;
    typeRequired: string;
    brandRequired: string;
    quantityNegative: string;
    provideImage: string;
};

export const createProductSchema = (messages: ProductValidationMessages) => {
    const productImage = z.instanceof(File)
        .refine(file => file.size > 0, messages.productImageRequired)
        .refine(file => file.size <= 5 * 1024 * 1024, messages.productImageSize)
        .refine(
            file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
            messages.productImageType
        );

    return z.object({
        name: z.string().trim().min(2, messages.productNameMin).max(100),
        description: z.string().trim().min(10, messages.productDescriptionMin).max(2000),
        price: z.coerce.number().int().min(100, messages.productPriceMin),
        type: z.string().trim().min(1, messages.typeRequired),
        brand: z.string().trim().min(1, messages.brandRequired),
        quantity: z.coerce.number().int().min(0, messages.quantityNegative),
        pictureUrl: z.string().optional(),
        file: productImage.optional()
    }).superRefine((data, context) => {
        if (!data.pictureUrl && !data.file) {
            context.addIssue({
                code: 'custom',
                path: ['file'],
                message: messages.provideImage
            });
        }
    });
};

export type CreateProductSchema = z.infer<ReturnType<typeof createProductSchema>>;
