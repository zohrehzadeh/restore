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
            toast.success('Product deactivated successfully.');
            setDeleteTarget(null);
        } catch {
            return;
        }
    };

    const restore = async (product: Product) => {
        try {
            await restoreProduct(product.id).unwrap();
            toast.success(`${product.name} restored successfully.`);
        } catch {
            return;
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                <Box>
                    <Typography variant="h4" component="h1">Inventory</Typography>
                    <Typography variant="body2" color="text.secondary">Manage products, pricing, and stock.</Typography>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={openCreateForm}>
                    Create product
                </Button>
            </Box>

            {isError ? (
                <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>
                    Could not load inventory.
                </Alert>
            ) : isLoading ? (
                <Paper sx={{ p: 2 }}>
                    {Array.from({ length: 8 }, (_, index) => <Skeleton key={index} height={56} />)}
                </Paper>
            ) : !data || data.items.length === 0 ? (
                <Paper sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6">No products found.</Typography>
                    <Typography color="text.secondary" sx={{ mt: 1 }}>Create a product or adjust the catalog filters.</Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper} aria-busy={isFetching}>
                    <Table sx={{ minWidth: 760 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Product</TableCell>
                                <TableCell align="right">Price</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell>Brand</TableCell>
                                <TableCell align="right">Quantity</TableCell>
                                <TableCell align="right">Actions</TableCell>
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
                                                    {!product.isActive && <Chip size="small" color="warning" label="Inactive" />}
                                                </Box>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell align="right">{currencyFormat(product.price)}</TableCell>
                                    <TableCell>{product.type}</TableCell>
                                    <TableCell>{product.brand}</TableCell>
                                    <TableCell align="right">{product.quantity}</TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Edit product">
                                            <IconButton onClick={() => openEditForm(product)} aria-label={`Edit ${product.name}`}>
                                                <EditOutlined />
                                            </IconButton>
                                        </Tooltip>
                                        {product.isActive ? (
                                            <Tooltip title="Deactivate product">
                                                <IconButton color="error" onClick={() => setDeleteTarget(product)} aria-label={`Deactivate ${product.name}`}>
                                                    <DeleteOutlined />
                                                </IconButton>
                                            </Tooltip>
                                        ) : (
                                            <Tooltip title="Restore product">
                                                <span>
                                                    <IconButton color="success" disabled={isRestoring} onClick={() => restore(product)} aria-label={`Restore ${product.name}`}>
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
                <DialogTitle>{selectedProduct ? `Edit ${selectedProduct.name}` : 'Create product'}</DialogTitle>
                <DialogContent dividers>
                    <ProductForm product={selectedProduct} onCancel={closeForm} onSaved={closeForm} />
                </DialogContent>
            </Dialog>

            <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
                <DialogTitle>Deactivate product?</DialogTitle>
                <DialogContent>
                    <Typography>
                        Deactivate “{deleteTarget?.name}” and remove it from the public catalog and open baskets?
                        Existing orders keep their purchased product snapshots, and admins can restore it later.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)} disabled={isDeleting}>Cancel</Button>
                    <Button color="error" variant="contained" onClick={confirmDelete} loading={isDeleting}>
                        Deactivate
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
