import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useEffect } from 'react';
import { useForm, useWatch, type Resolver } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useCreateProductMutation, useUpdateProductMutation } from '../../app/api/adminApi';
import { useFetchFiltersQuery } from '../../app/api/CatalogApi';
import type { Product } from '../../app/models/Product';
import AppDropzone, { type ProductImageFile } from '../../app/shared/components/AppDropzone';
import AppSelectInput from '../../app/shared/components/AppSelectInput';
import AppTextInput from '../../app/shared/components/AppTextInput';
import { createProductSchema, type CreateProductSchema } from '../../src/lib/createProductSchema';

type Props = {
    product: Product | null;
    onCancel: () => void;
    onSaved: () => void;
};

export default function ProductForm({ product, onCancel, onSaved }: Props) {
    const { control, handleSubmit, reset, formState: { isSubmitting } } =
        useForm<CreateProductSchema>({
            mode: 'onTouched',
            resolver: zodResolver(createProductSchema) as unknown as Resolver<CreateProductSchema>,
            defaultValues: {
                name: product?.name ?? '',
                description: product?.description ?? '',
                price: product?.price ?? 0,
                type: product?.type ?? '',
                brand: product?.brand ?? '',
                quantity: product?.quantity ?? 0,
                pictureUrl: product?.pictureUrl
            }
        });
    const watchFile = useWatch({ control, name: 'file' }) as ProductImageFile | undefined;
    const { data: filters, isLoading: filtersLoading, isError: filtersError } = useFetchFiltersQuery();
    const [createProduct] = useCreateProductMutation();
    const [updateProduct] = useUpdateProductMutation();

    useEffect(() => {
        if (!product) return;
        reset({
            name: product.name,
            description: product.description,
            price: product.price,
            type: product.type,
            brand: product.brand,
            quantity: product.quantity,
            pictureUrl: product.pictureUrl
        });
    }, [product, reset]);

    useEffect(() => () => {
        if (watchFile?.preview) URL.revokeObjectURL(watchFile.preview);
    }, [watchFile]);

    const createFormData = (data: CreateProductSchema) => {
        const formData = new FormData();
        const append = (key: string, value: string | number | undefined) => {
            if (value !== undefined && value !== null) formData.append(key, String(value));
        };

        append('name', data.name);
        append('description', data.description);
        append('price', data.price);
        append('type', data.type);
        append('brand', data.brand);
        append('quantity', data.quantity);
        if (data.file) formData.append('file', data.file);

        return formData;
    };

    const onSubmit = async (data: CreateProductSchema) => {
        try {
            const formData = createFormData(data);
            if (product) await updateProduct({ id: product.id, data: formData }).unwrap();
            else await createProduct(formData).unwrap();

            toast.success(`Product ${product ? 'updated' : 'created'} successfully.`);
            onSaved();
        } catch {
            return;
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ p: { xs: 2, md: 1 } }}>
            <Stack spacing={3}>
                <Box>
                    <Typography variant="h5" component="h2">Product details</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {product ? 'Update the product and optionally replace its image.' : 'Create a product and upload its image.'}
                    </Typography>
                </Box>

                <AppTextInput control={control} name="name" label="Product name" required />

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                    <AppSelectInput
                        items={filters?.brands ?? []}
                        control={control}
                        name="brand"
                        label="Brand"
                        disabled={filtersLoading || filtersError}
                        required
                    />
                    <AppSelectInput
                        items={filters?.types ?? []}
                        control={control}
                        name="type"
                        label="Type"
                        disabled={filtersLoading || filtersError}
                        required
                    />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                    <AppTextInput control={control} name="price" label="Price in cents" type="number" required />
                    <AppTextInput control={control} name="quantity" label="Quantity in stock" type="number" required />
                </Box>

                <AppTextInput
                    control={control}
                    name="description"
                    label="Description"
                    multiline
                    rows={4}
                    required
                />

                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 220px' },
                    gap: 3,
                    alignItems: 'center'
                }}>
                    <AppDropzone control={control} name="file" />
                    {(watchFile?.preview || product?.pictureUrl) && (
                        <Box
                            component="img"
                            src={watchFile?.preview ?? product?.pictureUrl}
                            alt={`${product?.name ?? 'Product'} preview`}
                            sx={{
                                width: '100%',
                                maxHeight: 220,
                                objectFit: 'contain',
                                borderRadius: 1,
                                border: '1px solid',
                                borderColor: 'divider'
                            }}
                        />
                    )}
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button onClick={onCancel} variant="outlined" color="inherit" disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="contained" loading={isSubmitting}>
                        {product ? 'Save changes' : 'Create product'}
                    </Button>
                </Box>
            </Stack>
        </Box>
    );
}
