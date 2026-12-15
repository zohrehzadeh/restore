import { FormControl, FormControlLabel, FormLabel, Paper, Radio, RadioGroup } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../app/store/store';
import type { ProductSort } from '../../app/models/productParams';
import { setOrderBy } from './catalogSlice';

const sortOptions: { value: ProductSort; label: string }[] = [
    { value: 'name', label: 'Alphabetical' },
    { value: 'price', label: 'Price: Low to high' },
    { value: 'priceDesc', label: 'Price: High to low' }
];

export default function CatalogSort() {
    const orderBy = useAppSelector(state => state.catalog.orderBy);
    const dispatch = useAppDispatch();

    return (
        <Paper sx={{ p: 2 }}>
            <FormControl>
                <FormLabel id="catalog-sort-label">Sort products</FormLabel>
                <RadioGroup aria-labelledby="catalog-sort-label" name="catalog-sort" value={orderBy}>
                    {sortOptions.map(option => (
                        <FormControlLabel key={option.value} value={option.value} label={option.label}
                            control={<Radio onChange={() => dispatch(setOrderBy(option.value))} />} />
                    ))}
                </RadioGroup>
            </FormControl>
        </Paper>
    );
}
