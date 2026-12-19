import { UploadFile } from '@mui/icons-material';
import { Box, FormControl, FormHelperText, Typography } from '@mui/material';
import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

export type ProductImageFile = File & { preview: string };

type Props<T extends FieldValues> = UseControllerProps<T>;

export default function AppDropzone<T extends FieldValues>({
    control,
    name,
    rules,
    defaultValue,
    shouldUnregister
}: Props<T>) {
    const { field, fieldState } = useController({
        control,
        name,
        rules,
        defaultValue,
        shouldUnregister
    });
    const { t } = useTranslation();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;

        field.onChange(Object.assign(file, {
            preview: URL.createObjectURL(file)
        }) as ProductImageFile);
    }, [field]);

    const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
        onDrop,
        accept: {
            'image/jpeg': ['.jpg', '.jpeg'],
            'image/png': ['.png'],
            'image/webp': ['.webp']
        },
        maxFiles: 1,
        maxSize: 5 * 1024 * 1024,
        multiple: false
    });

    const rejection = fileRejections[0]?.errors[0];
    const rejectionMessage = rejection?.code === 'file-too-large'
        ? t('validation.productImageSize')
        : rejection?.code === 'file-invalid-type'
            ? t('validation.productImageType')
            : rejection?.code === 'too-many-files'
                ? t('validation.tooManyFiles')
                : rejection?.message;

    return (
        <Box {...getRootProps()} sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 1,
            width: { xs: '100%', sm: 420 },
            minHeight: 200,
            p: 3,
            border: '2px dashed',
            borderColor: isDragActive ? 'success.main' : 'divider',
            borderRadius: 2,
            bgcolor: isDragActive ? 'success.50' : 'background.default',
            cursor: 'pointer',
            textAlign: 'center'
        }}>
            <FormControl error={!!fieldState.error || !!rejectionMessage} sx={{ alignItems: 'center' }}>
                <input {...getInputProps()} />
                <UploadFile sx={{ fontSize: 72, color: 'text.secondary' }} />
                <Typography variant="h6">{t('admin.dropImage')}</Typography>
                <Typography variant="body2" color="text.secondary">{t('admin.imageRequirements')}</Typography>
                <FormHelperText>{fieldState.error?.message ?? rejectionMessage}</FormHelperText>
            </FormControl>
        </Box>
    );
}
