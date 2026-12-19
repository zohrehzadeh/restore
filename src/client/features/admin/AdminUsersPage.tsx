import { Alert, Box, Button, Chip, Paper, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useFetchAdminUsersQuery, useUpdateUserLockoutMutation, useUpdateUserRolesMutation } from '../../app/api/adminApi';
import { useUserInfoQuery } from '../../app/api/accountApi';
import type { AdminUser } from '../../app/models/admin';

export default function AdminUsersPage() {
    const { data: users, isLoading, isError, refetch, isFetching } = useFetchAdminUsersQuery();
    const { data: currentUser } = useUserInfoQuery();
    const [updateRoles, { isLoading: isUpdatingRoles }] = useUpdateUserRolesMutation();
    const [updateLockout, { isLoading: isUpdatingLockout }] = useUpdateUserLockoutMutation();
    const { t } = useTranslation();
    const busy = isUpdatingRoles || isUpdatingLockout || isFetching;

    const localizedRole = (role: string) => role === 'Admin' ? t('admin.roleAdmin') : role === 'Member' ? t('admin.roleMember') : role;

    const toggleAdmin = async (user: AdminUser) => {
        const roles = user.roles.includes('Admin')
            ? user.roles.filter(role => role !== 'Admin')
            : [...user.roles, 'Admin'];

        try {
            await updateRoles({ id: user.id, roles }).unwrap();
            toast.success(t('admin.rolesUpdated', { email: user.email }));
        } catch {
            return;
        }
    };

    const toggleLockout = async (user: AdminUser) => {
        try {
            await updateLockout({ id: user.id, locked: !user.isLockedOut }).unwrap();
            toast.success(t(user.isLockedOut ? 'admin.userNowUnlocked' : 'admin.userNowLocked', { email: user.email }));
        } catch {
            return;
        }
    };

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" component="h1">{t('admin.userAdminTitle')}</Typography>
                <Typography variant="body2" color="text.secondary">
                    {t('admin.userAdminSubtitle')}
                </Typography>
            </Box>

            {isError ? (
                <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>{t('common.retry')}</Button>}>
                    {t('admin.loadUsersError')}
                </Alert>
            ) : isLoading ? (
                <Paper sx={{ p: 2 }}>{Array.from({ length: 8 }, (_, index) => <Skeleton key={index} height={56} />)}</Paper>
            ) : !users || users.length === 0 ? (
                <Paper sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6">{t('admin.noUsers')}</Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper} aria-busy={isFetching}>
                    <Table sx={{ minWidth: 800 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('common.email')}</TableCell>
                                <TableCell>{t('common.roles')}</TableCell>
                                <TableCell>{t('common.status')}</TableCell>
                                <TableCell align="right">{t('common.actions')}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {users.map(user => {
                                const isSelf = currentUser?.email === user.email;
                                return (
                                    <TableRow key={user.id} hover>
                                        <TableCell>
                                            {user.email}
                                            {isSelf && <Typography component="span" variant="caption" color="text.secondary"> ({t('admin.you')})</Typography>}
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                                {user.roles.map(role => <Chip key={role} size="small" label={localizedRole(role)} color={role === 'Admin' ? 'primary' : 'default'} />)}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip size="small" label={user.isLockedOut ? t('account.locked') : t('account.active')} color={user.isLockedOut ? 'error' : 'success'} />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                                                <Button size="small" variant="outlined" disabled={busy} onClick={() => toggleAdmin(user)}>
                                                    {user.roles.includes('Admin') ? t('admin.removeAdmin') : t('admin.makeAdmin')}
                                                </Button>
                                                <Button
                                                    size="small"
                                                    color={user.isLockedOut ? 'success' : 'error'}
                                                    variant="outlined"
                                                    disabled={busy || (isSelf && !user.isLockedOut)}
                                                    onClick={() => toggleLockout(user)}
                                                >
                                                    {user.isLockedOut ? t('admin.unlock') : t('admin.lock')}
                                                </Button>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
}
