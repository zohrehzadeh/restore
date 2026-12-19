import { FormControl, FormHelperText, InputLabel, MenuItem, Select } from '@mui/material';
import type { SelectProps } from '@mui/material/Select';
import type { FieldValues, Path, UseControllerProps } from 'react-hook-form';
import { useController } from 'react-hook-form';

type Props<T extends FieldValues> = UseControllerProps<T> &
    Omit<SelectProps, 'name' | 'defaultValue' | 'value' | 'onChange'> & {
        label: string;
        name: Path<T>;
        items: string[];
    };

export default function AppSelectInput<T extends FieldValues>({
    control,
    name,
    rules,
    defaultValue,
    shouldUnregister,
    label,
    items,
    ...selectProps
}: Props<T>) {
    const { field, fieldState } = useController({
        control,
        name,
        rules,
        defaultValue,
        shouldUnregister
    });

    return (
        <FormControl fullWidth error={!!fieldState.error}>
            <InputLabel>{label}</InputLabel>
            <Select
                {...selectProps}
                {...field}
                value={field.value ?? ''}
                label={label}
            >
                {items.map(item => <MenuItem value={item} key={item}>{item}</MenuItem>)}
            </Select>
            <FormHelperText>{fieldState.error?.message}</FormHelperText>
        </FormControl>
    );
}
