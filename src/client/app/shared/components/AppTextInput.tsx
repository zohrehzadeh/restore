import { TextField, type TextFieldProps } from '@mui/material';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import { useController } from 'react-hook-form';

type Props<T extends FieldValues> = UseControllerProps<T> &
    Omit<TextFieldProps, 'name' | 'defaultValue'> & {
        label: string;
    };

export default function AppTextInput<T extends FieldValues>({
    control,
    name,
    rules,
    defaultValue,
    shouldUnregister,
    label,
    ...textFieldProps
}: Props<T>) {
    const { field, fieldState } = useController({
        control,
        name,
        rules,
        defaultValue,
        shouldUnregister
    });

    return (
        <TextField
            {...textFieldProps}
            {...field}
            value={field.value ?? ''}
            label={label}
            fullWidth
            variant="outlined"
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
        />
    );
}
