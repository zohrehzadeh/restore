import { Box, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../app/store/store';
import type { ProductSort } from '../../app/models/productParams';
import { setOrderBy } from './catalogSlice';
import CatalogFilters from './CatalogFilters';
import { currencyFormat } from '../basket/basketUtils';

const sortOptions: { value: ProductSort; labelKey: string }[] = [
    { value: 'name', labelKey: 'catalog.alphabetical' },
    { value: 'price', labelKey: 'catalog.priceLowHigh' },
    { value: 'priceDesc', labelKey: 'catalog.priceHighLow' }
];

export default function CatalogSort() {
    const orderBy = useAppSelector(state => state.catalog.orderBy);
    const dispatch = useAppDispatch();
    const { t } = useTranslation();

    return (
        <Box component="aside" sx={{ position: { md: 'sticky' }, top: 145 }}>
            <Typography variant="overline" color="text.secondary">{t('catalog.pointOfView')}</Typography>
            <Box sx={{ mt: 2, pt: 3, borderTop: 1, borderColor: 'divider' }}>
                <FormControl fullWidth>
                    <FormLabel id="catalog-sort-label" sx={{ mb: 1.5 }}>{t('common.sortBy')}</FormLabel>
                    <RadioGroup aria-labelledby="catalog-sort-label" name="catalog-sort" value={orderBy}
                        sx={{ flexDirection: { xs: 'row', md: 'column' }, gap: { xs: 0, md: 0.5 } }}>
                        {sortOptions.map(option => (
                            <FormControlLabel key={option.value} value={option.value} label={t(option.labelKey)}
                                sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.8rem' }, mr: 2 }}
                                control={<Radio size="small" color="secondary" onChange={() => dispatch(setOrderBy(option.value))} />} />
                        ))}
                    </RadioGroup>
                </FormControl>
            </Box>
            <CatalogFilters />
            <Box sx={{ display: { xs: 'none', md: 'block' }, borderTop: 1, borderColor: 'divider', mt: 4, pt: 3 }}>
                <Typography variant="h6" sx={{ mb: 1 }}>{t('catalog.extraTitle')}</Typography>
                <Typography variant="body2" color="text.secondary">{t('common.freeDeliveryThreshold', { amount: currencyFormat(10000) })}</Typography>
            </Box>
        </Box>
    );
}
