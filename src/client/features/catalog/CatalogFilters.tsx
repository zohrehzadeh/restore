import { Box, Checkbox, FormControl, FormControlLabel, FormGroup, FormLabel } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useFetchFiltersQuery } from '../../app/api/CatalogApi';
import { useAppDispatch, useAppSelector } from '../../app/store/store';
import { setTypes } from './catalogSlice';

export default function CatalogFilters() {
    const { data: filters } = useFetchFiltersQuery();
    const types = useAppSelector(state => state.catalog.types);
    const dispatch = useAppDispatch();
    const { t } = useTranslation();

    if (!filters?.types.length) return null;

    const toggleType = (type: string) => {
        dispatch(setTypes(
            types.includes(type)
                ? types.filter(t => t !== type)
                : [...types, type]
        ));
    };

    return (
        <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 4, pt: 3 }}>
            <FormControl fullWidth>
                <FormLabel id="catalog-types-label" sx={{ mb: 1.5 }}>{t('common.productType')}</FormLabel>
                <FormGroup aria-labelledby="catalog-types-label" sx={{ flexDirection: { xs: 'row', md: 'column' }, gap: { xs: 0, md: 0.5 } }}>
                    {filters.types.map(type => (
                        <FormControlLabel key={type} label={type}
                            sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.8rem' }, mr: 2 }}
                            control={<Checkbox size="small" color="secondary" checked={types.includes(type)}
                                onChange={() => toggleType(type)} />} />
                    ))}
                </FormGroup>
            </FormControl>
        </Box>
    );
}
