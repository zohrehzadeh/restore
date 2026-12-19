import { Add, DeleteOutlined, EditOutlined, RestoreOutlined } from '@mui/icons-material';
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Paper,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography
} from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useDeleteProductMutation, useRestoreProductMutation } from '../../app/api/adminApi';
import { useFetchProductsQuery } from '../../app/api/CatalogApi';
import type { Product } from '../../app/models/Product';
import AppPagination from '../../app/shared/components/AppPagination';
import { useAppDispatch, useAppSelector } from '../../app/store/store';
import { currencyFormat } from '../basket/basketUtils';
import { setPageNumber } from '../catalog/catalogSlice';
import ProductForm from './ProductForm';

export default function InventoryPage() {
    const productParams = useAppSelector(state => state.catalog);
    const dispatch = useAppDispatch();
    const inventoryParams = { ...productParams, includeInactive: true };
    const { data, isLoading, isFetching, isError, refetch } = useFetchProductsQuery(inventoryParams);
    const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
    const [restoreProduct, { isLoading: isRestoring }] = useRestoreProductMutation();
    const [formOpen, setFormOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
    const { t } = useTranslation();

    const openCreateForm = () => {
        setSelectedProduct(null);
        setFormOpen(true);
    };

    const openEditForm = (product: Product) => {
        setSelectedProduct(product);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setSelectedProduct(null);
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        const deletedId = deleteTarget.id;
        const lastItemOnPage = data?.items.length === 1 && productParams.pageNumber > 1;

        try {
            await deleteProduct(deletedId).unwrap();
            if (lastItemOnPage) dispatch(setPageNumber(productParams.pageNumber - 1));
            toast.success(t('admin.productDeactivated'));
            setDeleteTarget(null);
        } catch {
            return;
        }
    };

    const restore = async (product: Product) => {
        try {
            await restoreProduct(product.id).unwrap();
            toast.success(t('admin.productRestored', { name: product.name }));
        } catch {
            return;
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                <Box>
                    <Typography variant="h4" component="h1">{t('admin.inventoryTitle')}</Typography>
                    <Typography variant="body2" color="text.secondary">{t('admin.inventorySubtitle')}</Typography>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={openCreateForm}>
                    {t('common.createProduct')}
                </Button>
            </Box>

            {isError ? (
                <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>{t('common.retry')}</Button>}>
                    {t('admin.loadInventoryError')}
                </Alert>
            ) : isLoading ? (
                <Paper sx={{ p: 2 }}>
                    {Array.from({ length: 8 }, (_, index) => <Skeleton key={index} height={56} />)}
                </Paper>
            ) : !data || data.items.length === 0 ? (
                <Paper sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6">{t('admin.noProducts')}</Typography>
                    <Typography color="text.secondary" sx={{ mt: 1 }}>{t('admin.noProductsText')}</Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper} aria-busy={isFetching}>
                    <Table sx={{ minWidth: 760 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('common.product')}</TableCell>
                                <TableCell align="right">{t('common.price')}</TableCell>
                                <TableCell>{t('common.type')}</TableCell>
                                <TableCell>{t('common.brand')}</TableCell>
                                <TableCell align="right">{t('common.quantity')}</TableCell>
                                <TableCell align="right">{t('common.actions')}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.items.map(product => (
                                <TableRow key={product.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Box
                                                component="img"
                                                src={product.pictureUrl}
                                                alt={product.name}
                                                sx={{ width: 56, height: 56, objectFit: 'contain', borderRadius: 1 }}
                                            />
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>{product.name}</Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Typography variant="caption" color="text.secondary">#{product.id}</Typography>
                                                    {!product.isActive && <Chip size="small" color="warning" label={t('admin.inactive')} />}
                                                </Box>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell align="right">{currencyFormat(product.price)}</TableCell>
                                    <TableCell>{product.type}</TableCell>
                                    <TableCell>{product.brand}</TableCell>
                                    <TableCell align="right">{product.quantity}</TableCell>
                                    <TableCell align="right">
                                        <Tooltip title={t('admin.editProduct')}>
                                            <IconButton onClick={() => openEditForm(product)} aria-label={t('admin.editAria', { name: product.name })}>
                                                <EditOutlined />
                                            </IconButton>
                                        </Tooltip>
                                        {product.isActive ? (
                                            <Tooltip title={t('admin.deactivateProduct')}>
                                                <IconButton color="error" onClick={() => setDeleteTarget(product)} aria-label={t('admin.deactivateAria', { name: product.name })}>
                                                    <DeleteOutlined />
                                                </IconButton>
                                            </Tooltip>
                                        ) : (
                                            <Tooltip title={t('admin.restoreProduct')}>
                                                <span>
                                                    <IconButton color="success" disabled={isRestoring} onClick={() => restore(product)} aria-label={t('admin.restoreAria', { name: product.name })}>
                                                        <RestoreOutlined />
                                                    </IconButton>
                                                </span>
                                            </Tooltip>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    {data.pagination && (
                        <Box sx={{ p: 3 }}>
                            <AppPagination
                                metadata={data.pagination}
                                disabled={isFetching}
                                onPageChange={page => dispatch(setPageNumber(page))}
                            />
                        </Box>
                    )}
                </TableContainer>
            )}

            <Dialog open={formOpen} onClose={closeForm} fullWidth maxWidth="md" scroll="body">
                <DialogTitle>{selectedProduct ? t('admin.editTitle', { name: selectedProduct.name }) : t('common.createProduct')}</DialogTitle>
                <DialogContent dividers>
                    <ProductForm product={selectedProduct} onCancel={closeForm} onSaved={closeForm} />
                </DialogContent>
            </Dialog>

            <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
                <DialogTitle>{t('admin.deactivateTitle')}</DialogTitle>
                <DialogContent>
                    <Typography>
                        {t('admin.deactivateBody', { name: deleteTarget?.name })}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)} disabled={isDeleting}>{t('common.cancel')}</Button>
                    <Button color="error" variant="contained" onClick={confirmDelete} loading={isDeleting}>
                        {t('admin.deactivate')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
