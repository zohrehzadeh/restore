import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Paper, Select, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useFetchAdminOrdersQuery, useRefundOrderMutation, useUpdateOrderStatusMutation } from '../../app/api/adminApi';
import { orderStatusValues } from '../../app/models/admin';
import type { Order } from '../../app/models/order';
import { formatDateTime } from '../../src/i18n/format';
import { currencyFormat } from '../basket/basketUtils';

const statuses = [
    'Pending',
    'PaymentReceived',
    'PaymentFailed',
    'PaymentMismatch',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled',
    'Refunded'
];

const nextStatus: Record<string, string[]> = {
    PaymentReceived: ['Processing'],
    Processing: ['Shipped'],
    Shipped: ['Delivered'],
    Pending: ['Cancelled'],
    PaymentFailed: ['Cancelled']
};

function statusColor(status: string): 'default' | 'success' | 'warning' | 'error' | 'info' {
    if (status === 'Delivered') return 'success';
    if (status === 'PaymentMismatch') return 'warning';
    if (status === 'PaymentFailed' || status === 'Cancelled') return 'error';
    if (status === 'Processing' || status === 'Shipped') return 'info';
    return 'default';
}

export default function AdminOrdersPage() {
    const [statusFilter, setStatusFilter] = useState('');
    const { data: orders, isLoading, isError, refetch, isFetching } = useFetchAdminOrdersQuery(statusFilter || undefined);
    const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();
    const [refundOrder, { isLoading: isRefunding }] = useRefundOrderMutation();
    const [refundTarget, setRefundTarget] = useState<Order | null>(null);
    const { t } = useTranslation();

    const localizedStatus = (status: string) => t(`orderStatus.${status}`, { defaultValue: status });

    const changeStatus = async (order: Order, status: string) => {
        try {
            await updateStatus({ id: order.id, status: orderStatusValues[status] }).unwrap();
            toast.success(t('admin.orderStatusChanged', { id: order.id, status: localizedStatus(status) }));
        } catch {
            return;
        }
    };

    const confirmRefund = async () => {
        if (!refundTarget) return;
        try {
            await refundOrder(refundTarget.id).unwrap();
            toast.success(t('admin.orderRefunded', { id: refundTarget.id }));
            setRefundTarget(null);
        } catch {
            return;
        }
    };

    const canRefund = (order: Order) =>
        !['Pending', 'PaymentFailed', 'Cancelled', 'Refunded'].includes(order.orderStatus);

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                <Box>
                    <Typography variant="h4" component="h1">{t('admin.orderOperationsTitle')}</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {t('admin.orderOperationsSubtitle')}
                    </Typography>
                </Box>
                <FormControl size="small" sx={{ minWidth: 220 }}>
                    <InputLabel id="order-status-filter">{t('common.status')}</InputLabel>
                    <Select
                        labelId="order-status-filter"
                        label={t('common.status')}
                        value={statusFilter}
                        onChange={event => setStatusFilter(event.target.value)}
                    >
                        <MenuItem value="">{t('admin.allStatuses')}</MenuItem>
                        {statuses.map(status => <MenuItem key={status} value={status}>{localizedStatus(status)}</MenuItem>)}
                    </Select>
                </FormControl>
            </Box>

            {isError ? (
                <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>{t('common.retry')}</Button>}>
                    {t('admin.loadOrdersError')}
                </Alert>
            ) : isLoading ? (
                <Paper sx={{ p: 2 }}>{Array.from({ length: 8 }, (_, index) => <Skeleton key={index} height={56} />)}</Paper>
            ) : !orders || orders.length === 0 ? (
                <Paper sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6">{t('admin.noOrders')}</Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper} aria-busy={isFetching}>
                    <Table sx={{ minWidth: 900 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('common.order')}</TableCell>
                                <TableCell>{t('common.customer')}</TableCell>
                                <TableCell>{t('common.date')}</TableCell>
                                <TableCell>{t('common.status')}</TableCell>
                                <TableCell align="right">{t('common.total')}</TableCell>
                                <TableCell align="right">{t('admin.operations')}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orders.map(order => (
                                <TableRow key={order.id} hover>
                                    <TableCell>#{order.id}</TableCell>
                                    <TableCell>{order.buyerEmail}</TableCell>
                                    <TableCell>{formatDateTime(order.orderDate)}</TableCell>
                                    <TableCell>
                                        <Chip size="small" label={localizedStatus(order.orderStatus)} color={statusColor(order.orderStatus)} />
                                    </TableCell>
                                    <TableCell align="right">{currencyFormat(order.total)}</TableCell>
                                    <TableCell align="right">
                                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                                            {(nextStatus[order.orderStatus] ?? []).map(status => (
                                                <Button
                                                    key={status}
                                                    size="small"
                                                    variant="outlined"
                                                    disabled={isUpdating || isRefunding}
                                                    onClick={() => changeStatus(order, status)}
                                                >
                                                    {localizedStatus(status)}
                                                </Button>
                                            ))}
                                            {canRefund(order) && (
                                                <Button
                                                    size="small"
                                                    color="error"
                                                    variant="contained"
                                                    disabled={isUpdating || isRefunding}
                                                    onClick={() => setRefundTarget(order)}
                                                >
                                                    {t('admin.refund')}
                                                </Button>
                                            )}
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Dialog open={!!refundTarget} onClose={() => setRefundTarget(null)}>
                <DialogTitle>{t('admin.refundTitle', { id: refundTarget?.id })}</DialogTitle>
                <DialogContent>
                    <Typography>
                        {t('admin.refundBody', { amount: refundTarget ? currencyFormat(refundTarget.total) : '' })}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRefundTarget(null)} disabled={isRefunding}>{t('common.cancel')}</Button>
                    <Button color="error" variant="contained" onClick={confirmRefund} loading={isRefunding}>
                        {t('admin.refundOrder')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
