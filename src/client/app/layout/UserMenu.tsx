import { AccountCircleOutlined, DashboardOutlined, Inventory2Outlined, ListAlt, Logout, PeopleOutlined } from '@mui/icons-material';
import { Divider, Fade, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import { useState } from 'react';
import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useLogoutMutation, useUserInfoQuery } from '../api/accountApi';
import type { User } from '../models/user';

export default function UserMenu({ user }: { user: User }) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [logout] = useLogoutMutation();
    const { refetch } = useUserInfoQuery();
    const { t } = useTranslation();
    const open = Boolean(anchorEl);

    const handleClick = (event: MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => setAnchorEl(null);

    const handleLogout = async () => {
        handleClose();
        try {
            await logout().unwrap();
            await refetch();
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div>
            <IconButton
                color="inherit"
                onClick={handleClick}
                aria-controls={open ? 'user-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                aria-label={t('nav.accountMenu', { email: user.email })}
            >
                <AccountCircleOutlined />
            </IconButton>
            <Menu
                id="user-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                slotProps={{ list: { 'aria-labelledby': 'user-menu-button' } }}
                slots={{ transition: Fade }}
                disableScrollLock
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <MenuItem disabled>
                    <Typography variant="body2" color="text.secondary">{user.email}</Typography>
                </MenuItem>
                <Divider />
                <MenuItem component={Link} to="/orders" onClick={handleClose}>
                    <ListItemIcon><ListAlt fontSize="small" /></ListItemIcon>
                    <ListItemText>{t('common.orders')}</ListItemText>
                </MenuItem>
                {user.roles.includes('Admin') && (
                    <div>
                        <MenuItem component={Link} to="/admin" onClick={handleClose}>
                            <ListItemIcon><DashboardOutlined fontSize="small" /></ListItemIcon>
                            <ListItemText>{t('nav.adminDashboard')}</ListItemText>
                        </MenuItem>
                        <MenuItem component={Link} to="/admin/orders" onClick={handleClose}>
                            <ListItemIcon><ListAlt fontSize="small" /></ListItemIcon>
                            <ListItemText>{t('nav.orderOperations')}</ListItemText>
                        </MenuItem>
                        <MenuItem component={Link} to="/inventory" onClick={handleClose}>
                            <ListItemIcon><Inventory2Outlined fontSize="small" /></ListItemIcon>
                            <ListItemText>{t('common.inventory')}</ListItemText>
                        </MenuItem>
                        <MenuItem component={Link} to="/admin/users" onClick={handleClose}>
                            <ListItemIcon><PeopleOutlined fontSize="small" /></ListItemIcon>
                            <ListItemText>{t('common.users')}</ListItemText>
                        </MenuItem>
                    </div>
                )}
                <MenuItem onClick={handleLogout}>
                    <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
                    <ListItemText>{t('nav.logout')}</ListItemText>
                </MenuItem>
            </Menu>
        </div>
    );
}
