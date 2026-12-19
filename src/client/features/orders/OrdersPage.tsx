import { ArrowForward, ListAlt } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Divider, Paper, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useFetchOrdersQuery } from '../../app/api/orderApi';
import { currencyFormat } from '../basket/basketUtils';

const formatDate = (date: string) => new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium'
}).format(new Date(date));

const statusColor = (status: string): 'success' | 'warning' | 'error' | 'default' => {
    if (status === 'PaymentReceived') return 'success';
    if (status === 'Pending') return 'warning';
    if (status === 'PaymentFailed') return 'error';
    return 'default';
};

export default function OrdersPage() {
    const { data: orders, isLoading, isFetching, isError, refetch } = useFetchOrdersQuery();

    return (
        <Box>
            <Typography variant="overline" color="text.secondary">ORDER HISTORY</Typography>
            <Typography variant="h2" component="h1" sx={{ mt: 1, mb: 4 }}>Your orders.</Typography>
            <Divider sx={{ mb: 4 }} />
            {isLoading ? (
                <Stack spacing={2} role="status" aria-label="Loading orders">
                    <Skeleton variant="rounded" height={72} />
                    <Skeleton variant="rounded" height={72} />
                    <Skeleton variant="rounded" height={72} />
                </Stack>
            ) : isError ? (
                <Alert severity="error" action={<Button color="inherit" disabled={isFetching} onClick={() => refetch()}>Retry</Button>}>
                    Could not load your orders. Please try again.
                </Alert>
            ) : !orders?.length ? (
                <Paper sx={{ textAlign: 'center', px: 3, py: { xs: 7, md: 10 }, border: 1, borderColor: 'divider' }}>
                    <ListAlt sx={{ fontSize: 48, color: 'secondary.main', mb: 3 }} />
                    <Typography variant="h3" component="h2" sx={{ mb: 2 }}>No orders yet.</Typography>
                    <Typography color="text.secondary" sx={{ mb: 4 }}>When you place an order, it will appear here.</Typography>
                    <Button component={Link} to="/catalog" variant="contained" size="large" endIcon={<ArrowForward />}>Explore the collection</Button>
                </Paper>
            ) : (
                <TableContainer component={Paper} sx={{ border: 1, borderColor: 'divider' }} aria-busy={isFetching}>
                    <Table aria-label="Order history">
                        <TableHead>
                            <TableRow>
                                <TableCell>Order</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Total</TableCell>
                                <TableCell align="right">Details</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orders.map(order => (
                                <TableRow key={order.id} hover>
                                    <TableCell sx={{ fontWeight: 600 }}>#{order.id}</TableCell>
                                    <TableCell>{formatDate(order.orderDate)}</TableCell>
                                    <TableCell><Chip size="small" label={order.orderStatus} color={statusColor(order.orderStatus)} /></TableCell>
                                    <TableCell align="right">{currencyFormat(order.total)}</TableCell>
                                    <TableCell align="right">
                                        <Button component={Link} to={`/orders/${order.id}`} size="small">View</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
}
