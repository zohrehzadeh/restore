import { Inventory2Outlined, ListAlt, PeopleOutlined, WarningAmberOutlined } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Paper, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useFetchAdminDashboardQuery, useFetchAuditLogQuery } from '../../app/api/adminApi';
import { currencyFormat } from '../basket/basketUtils';

export default function AdminDashboardPage() {
    const { data, isLoading, isError, refetch } = useFetchAdminDashboardQuery();
    const { data: auditLogs } = useFetchAuditLogQuery();

    if (isLoading) {
        return <Box>{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} height={90} sx={{ mb: 1 }} />)}</Box>;
    }

    if (isError || !data) {
        return (
            <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>
                Could not load the admin dashboard.
            </Alert>
        );
    }

    const cards = [
        { label: 'Revenue', value: currencyFormat(data.revenue) },
        { label: 'Payment mismatches', value: data.paymentMismatchCount, warning: data.paymentMismatchCount > 0 },
        { label: 'Payment failures', value: data.paymentFailedCount },
        { label: 'Inactive products', value: data.inactiveProductCount }
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                <Box>
                    <Typography variant="h4" component="h1">Admin dashboard</Typography>
                    <Typography variant="body2" color="text.secondary">Operational metrics and recent sensitive actions.</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Button component={Link} to="/admin/orders" startIcon={<ListAlt />} variant="outlined">Orders</Button>
                    <Button component={Link} to="/inventory" startIcon={<Inventory2Outlined />} variant="outlined">Inventory</Button>
                    <Button component={Link} to="/admin/users" startIcon={<PeopleOutlined />} variant="outlined">Users</Button>
                </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
                {cards.map(card => (
                    <Paper key={card.label} sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {card.warning && <WarningAmberOutlined color="warning" />}
                            <Typography color="text.secondary" variant="body2">{card.label}</Typography>
                        </Box>
                        <Typography variant="h4" sx={{ mt: 1 }}>{card.value}</Typography>
                    </Paper>
                ))}
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 2, mb: 3 }}>
                <TableContainer component={Paper}>
                    <Typography variant="h6" sx={{ p: 2, pb: 0 }}>Recent orders</Typography>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Order</TableCell>
                                <TableCell>Customer</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Total</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.recentOrders.map(order => (
                                <TableRow key={order.id} hover>
                                    <TableCell>#{order.id}</TableCell>
                                    <TableCell>{order.buyerEmail}</TableCell>
                                    <TableCell><Chip size="small" label={order.orderStatus} color={order.orderStatus === 'PaymentMismatch' ? 'warning' : 'default'} /></TableCell>
                                    <TableCell align="right">{currencyFormat(order.total)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TableContainer component={Paper}>
                    <Typography variant="h6" sx={{ p: 2, pb: 0 }}>Low stock</Typography>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Product</TableCell>
                                <TableCell align="right">Qty</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.lowStockProducts.length === 0 ? (
                                <TableRow><TableCell colSpan={2}>No low-stock products.</TableCell></TableRow>
                            ) : data.lowStockProducts.map(product => (
                                <TableRow key={product.id} hover>
                                    <TableCell>{product.name}</TableCell>
                                    <TableCell align="right">{product.quantity}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            <TableContainer component={Paper}>
                <Typography variant="h6" sx={{ p: 2, pb: 0 }}>Recent audit events</Typography>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Time</TableCell>
                            <TableCell>Actor</TableCell>
                            <TableCell>Action</TableCell>
                            <TableCell>Entity</TableCell>
                            <TableCell>Details</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {(auditLogs ?? []).slice(0, 10).map(log => (
                            <TableRow key={log.id} hover>
                                <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
                                <TableCell>{log.actorEmail}</TableCell>
                                <TableCell>{log.action}</TableCell>
                                <TableCell>{log.entityName} #{log.entityId}</TableCell>
                                <TableCell>{log.details}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}
