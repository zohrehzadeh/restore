import { Alert, Box, Button, Chip, Paper, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { toast } from 'react-toastify';
import { useFetchAdminUsersQuery, useUpdateUserLockoutMutation, useUpdateUserRolesMutation } from '../../app/api/adminApi';
import { useUserInfoQuery } from '../../app/api/accountApi';
import type { AdminUser } from '../../app/models/admin';

export default function AdminUsersPage() {
    const { data: users, isLoading, isError, refetch, isFetching } = useFetchAdminUsersQuery();
    const { data: currentUser } = useUserInfoQuery();
    const [updateRoles, { isLoading: isUpdatingRoles }] = useUpdateUserRolesMutation();
    const [updateLockout, { isLoading: isUpdatingLockout }] = useUpdateUserLockoutMutation();
    const busy = isUpdatingRoles || isUpdatingLockout || isFetching;

    const toggleAdmin = async (user: AdminUser) => {
        const roles = user.roles.includes('Admin')
            ? user.roles.filter(role => role !== 'Admin')
            : [...user.roles, 'Admin'];

        try {
            await updateRoles({ id: user.id, roles }).unwrap();
            toast.success(`Roles updated for ${user.email}.`);
        } catch {
            return;
        }
    };

    const toggleLockout = async (user: AdminUser) => {
        try {
            await updateLockout({ id: user.id, locked: !user.isLockedOut }).unwrap();
            toast.success(`${user.email} is now ${user.isLockedOut ? 'unlocked' : 'locked'}.`);
        } catch {
            return;
        }
    };

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" component="h1">User administration</Typography>
                <Typography variant="body2" color="text.secondary">
                    Manage roles and account lockout. The server prevents removing the final admin or locking yourself out.
                </Typography>
            </Box>

            {isError ? (
                <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>
                    Could not load users.
                </Alert>
            ) : isLoading ? (
                <Paper sx={{ p: 2 }}>{Array.from({ length: 8 }, (_, index) => <Skeleton key={index} height={56} />)}</Paper>
            ) : !users || users.length === 0 ? (
                <Paper sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6">No users found.</Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper} aria-busy={isFetching}>
                    <Table sx={{ minWidth: 800 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Email</TableCell>
                                <TableCell>Roles</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {users.map(user => {
                                const isSelf = currentUser?.email === user.email;
                                return (
                                    <TableRow key={user.id} hover>
                                        <TableCell>
                                            {user.email}
                                            {isSelf && <Typography component="span" variant="caption" color="text.secondary"> (you)</Typography>}
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                                {user.roles.map(role => <Chip key={role} size="small" label={role} color={role === 'Admin' ? 'primary' : 'default'} />)}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip size="small" label={user.isLockedOut ? 'Locked' : 'Active'} color={user.isLockedOut ? 'error' : 'success'} />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                                                <Button size="small" variant="outlined" disabled={busy} onClick={() => toggleAdmin(user)}>
                                                    {user.roles.includes('Admin') ? 'Remove admin' : 'Make admin'}
                                                </Button>
                                                <Button
                                                    size="small"
                                                    color={user.isLockedOut ? 'success' : 'error'}
                                                    variant="outlined"
                                                    disabled={busy || (isSelf && !user.isLockedOut)}
                                                    onClick={() => toggleLockout(user)}
                                                >
                                                    {user.isLockedOut ? 'Unlock' : 'Lock'}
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
