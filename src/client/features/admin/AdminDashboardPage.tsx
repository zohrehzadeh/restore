import { Inventory2Outlined, ListAlt, PeopleOutlined, WarningAmberOutlined } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Paper, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useFetchAdminDashboardQuery, useFetchAuditLogQuery } from '../../app/api/adminApi';
import { formatDateTime } from '../../src/i18n/format';
import { currencyFormat } from '../basket/basketUtils';

export default function AdminDashboardPage() {
    const { data, isLoading, isError, refetch } = useFetchAdminDashboardQuery();
    const { data: auditLogs } = useFetchAuditLogQuery();
    const { t } = useTranslation();

    if (isLoading) {
        return <Box>{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} height={90} sx={{ mb: 1 }} />)}</Box>;
    }

    if (isError || !data) {
        return (
            <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>{t('common.retry')}</Button>}>
                {t('admin.loadDashboardError')}
            </Alert>
        );
    }

    const cards = [
        { label: t('admin.revenue'), value: currencyFormat(data.revenue) },
        { label: t('admin.paymentMismatches'), value: data.paymentMismatchCount, warning: data.paymentMismatchCount > 0 },
        { label: t('admin.paymentFailures'), value: data.paymentFailedCount },
        { label: t('admin.inactiveProducts'), value: data.inactiveProductCount }
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                <Box>
                    <Typography variant="h4" component="h1">{t('admin.dashboardTitle')}</Typography>
                    <Typography variant="body2" color="text.secondary">{t('admin.dashboardSubtitle')}</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Button component={Link} to="/admin/orders" startIcon={<ListAlt />} variant="outlined">{t('common.orders')}</Button>
                    <Button component={Link} to="/inventory" startIcon={<Inventory2Outlined />} variant="outlined">{t('common.inventory')}</Button>
                    <Button component={Link} to="/admin/users" startIcon={<PeopleOutlined />} variant="outlined">{t('common.users')}</Button>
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
                    <Typography variant="h6" sx={{ p: 2, pb: 0 }}>{t('admin.recentOrders')}</Typography>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('common.order')}</TableCell>
                                <TableCell>{t('common.customer')}</TableCell>
                                <TableCell>{t('common.status')}</TableCell>
                                <TableCell align="right">{t('common.total')}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.recentOrders.map(order => (
                                <TableRow key={order.id} hover>
                                    <TableCell>#{order.id}</TableCell>
                                    <TableCell>{order.buyerEmail}</TableCell>
                                    <TableCell><Chip size="small" label={t(`orderStatus.${order.orderStatus}`, { defaultValue: order.orderStatus })} color={order.orderStatus === 'PaymentMismatch' ? 'warning' : 'default'} /></TableCell>
                                    <TableCell align="right">{currencyFormat(order.total)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TableContainer component={Paper}>
                    <Typography variant="h6" sx={{ p: 2, pb: 0 }}>{t('admin.lowStock')}</Typography>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('common.product')}</TableCell>
                                <TableCell align="right">{t('admin.qty')}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.lowStockProducts.length === 0 ? (
                                <TableRow><TableCell colSpan={2}>{t('admin.noLowStock')}</TableCell></TableRow>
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
                <Typography variant="h6" sx={{ p: 2, pb: 0 }}>{t('admin.recentAudit')}</Typography>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>{t('admin.time')}</TableCell>
                            <TableCell>{t('admin.actor')}</TableCell>
                            <TableCell>{t('admin.action')}</TableCell>
                            <TableCell>{t('admin.entity')}</TableCell>
                            <TableCell>{t('common.details')}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {(auditLogs ?? []).slice(0, 10).map(log => (
                            <TableRow key={log.id} hover>
                                <TableCell>{formatDateTime(log.createdAt)}</TableCell>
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
