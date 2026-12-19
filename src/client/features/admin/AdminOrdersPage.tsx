import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Paper, Select, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { useFetchAdminOrdersQuery, useRefundOrderMutation, useUpdateOrderStatusMutation } from '../../app/api/adminApi';
import { orderStatusValues } from '../../app/models/admin';
import type { Order } from '../../app/models/order';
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

    const changeStatus = async (order: Order, status: string) => {
        try {
            await updateStatus({ id: order.id, status: orderStatusValues[status] }).unwrap();
            toast.success(`Order #${order.id} changed to ${status}.`);
        } catch {
            return;
        }
    };

    const confirmRefund = async () => {
        if (!refundTarget) return;
        try {
            await refundOrder(refundTarget.id).unwrap();
            toast.success(`Order #${refundTarget.id} was fully refunded.`);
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
                    <Typography variant="h4" component="h1">Order operations</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Review payment problems, advance fulfillment, cancel unpaid orders, or issue full refunds.
                    </Typography>
                </Box>
                <FormControl size="small" sx={{ minWidth: 220 }}>
                    <InputLabel id="order-status-filter">Status</InputLabel>
                    <Select
                        labelId="order-status-filter"
                        label="Status"
                        value={statusFilter}
                        onChange={event => setStatusFilter(event.target.value)}
                    >
                        <MenuItem value="">All statuses</MenuItem>
                        {statuses.map(status => <MenuItem key={status} value={status}>{status}</MenuItem>)}
                    </Select>
                </FormControl>
            </Box>

            {isError ? (
                <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>
                    Could not load orders.
                </Alert>
            ) : isLoading ? (
                <Paper sx={{ p: 2 }}>{Array.from({ length: 8 }, (_, index) => <Skeleton key={index} height={56} />)}</Paper>
            ) : !orders || orders.length === 0 ? (
                <Paper sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6">No orders found.</Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper} aria-busy={isFetching}>
                    <Table sx={{ minWidth: 900 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Order</TableCell>
                                <TableCell>Customer</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Total</TableCell>
                                <TableCell align="right">Operations</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orders.map(order => (
                                <TableRow key={order.id} hover>
                                    <TableCell>#{order.id}</TableCell>
                                    <TableCell>{order.buyerEmail}</TableCell>
                                    <TableCell>{new Date(order.orderDate).toLocaleString()}</TableCell>
                                    <TableCell>
                                        <Chip size="small" label={order.orderStatus} color={statusColor(order.orderStatus)} />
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
                                                    {status}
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
                                                    Refund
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
                <DialogTitle>Refund order #{refundTarget?.id}?</DialogTitle>
                <DialogContent>
                    <Typography>
                        This issues a full Stripe refund for {refundTarget && currencyFormat(refundTarget.total)}.
                        Inventory is restored automatically only for unshipped orders. Partial refunds are intentionally not supported in this MVP.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRefundTarget(null)} disabled={isRefunding}>Cancel</Button>
                    <Button color="error" variant="contained" onClick={confirmRefund} loading={isRefunding}>
                        Refund order
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
