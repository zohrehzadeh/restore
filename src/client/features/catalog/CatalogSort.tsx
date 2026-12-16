import { Box, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../app/store/store';
import type { ProductSort } from '../../app/models/productParams';
import { setOrderBy } from './catalogSlice';
import CatalogFilters from './CatalogFilters';

const sortOptions: { value: ProductSort; label: string }[] = [
    { value: 'name', label: 'Alphabetical' },
    { value: 'price', label: 'Price: Low to high' },
    { value: 'priceDesc', label: 'Price: High to low' }
];

export default function CatalogSort() {
    const orderBy = useAppSelector(state => state.catalog.orderBy);
    const dispatch = useAppDispatch();

    return (
        <Box component="aside" sx={{ position: { md: 'sticky' }, top: 145 }}>
            <Typography variant="overline" color="text.secondary">YOUR POINT OF VIEW</Typography>
            <Box sx={{ mt: 2, pt: 3, borderTop: 1, borderColor: 'divider' }}>
                <FormControl fullWidth>
                    <FormLabel id="catalog-sort-label" sx={{ mb: 1.5 }}>Sort by</FormLabel>
                    <RadioGroup aria-labelledby="catalog-sort-label" name="catalog-sort" value={orderBy}
                        sx={{ flexDirection: { xs: 'row', md: 'column' }, gap: { xs: 0, md: 0.5 } }}>
                        {sortOptions.map(option => (
                            <FormControlLabel key={option.value} value={option.value} label={option.label}
                                sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.8rem' }, mr: 2 }}
                                control={<Radio size="small" color="secondary" onChange={() => dispatch(setOrderBy(option.value))} />} />
                        ))}
                    </RadioGroup>
                </FormControl>
            </Box>
            <CatalogFilters />
            <Box sx={{ display: { xs: 'none', md: 'block' }, borderTop: 1, borderColor: 'divider', mt: 4, pt: 3 }}>
                <Typography variant="h6" sx={{ mb: 1 }}>A little extra, on us.</Typography>
                <Typography variant="body2" color="text.secondary">Delivery is free when your bag reaches $100.</Typography>
            </Box>
        </Box>
    );
}
