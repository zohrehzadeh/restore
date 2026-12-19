import { DarkModeOutlined, LightModeOutlined, ShoppingBagOutlined, ArrowOutward } from '@mui/icons-material';
import { AppBar, Badge, Box, Button, Container, IconButton, LinearProgress, Stack, Toolbar, Tooltip, Typography } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../store/store';
import { setDarkMode } from './uiSlice';
import { useFetchBasketQuery } from '../api/basketApi';
import { useUserInfoQuery } from '../api/accountApi';
import UserMenu from './UserMenu';
import LanguageSwitcher from './LanguageSwitcher';
import { currencyFormat } from '../../features/basket/basketUtils';

const midLinks = [
    { titleKey: 'nav.shopAll', path: '/catalog' },
    { titleKey: 'nav.aboutUs', path: '/about' },
    { titleKey: 'nav.contact', path: '/contact' }
];

export default function NavBar() {
    const { isLoading, darkMode } = useAppSelector(state => state.ui);
    const dispatch = useAppDispatch();
    const { data: basket } = useFetchBasketQuery();
    const { data: user } = useUserInfoQuery();
    const { t } = useTranslation();
    const itemCount = basket?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;

    return (
        <AppBar position="sticky" color="transparent" sx={{ top: 0, bgcolor: 'background.default', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}>
            <Box sx={{ bgcolor: '#1c3028', color: '#eeeae1', py: 0.8, textAlign: 'center' }}>
                <Typography component="p" sx={{ fontSize: '0.65rem', letterSpacing: '0.13em', fontWeight: 500, px: 2 }}>
                    {t('nav.announcement')} <Box component="span" sx={{ ml: 1.5 }}>{t('nav.freeDelivery', { amount: currencyFormat(10000) })}</Box>
                </Typography>
            </Box>
            <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 4, lg: 7 } }}>
                <Toolbar disableGutters sx={{ minHeight: { xs: 72, md: 88 }, justifyContent: 'space-between', gap: 2 }}>
                    <Typography component={NavLink} to="/" aria-label={t('nav.homeAria')}
                        sx={{ color: 'inherit', textDecoration: 'none', fontSize: { xs: '1.15rem', sm: '1.4rem' }, fontWeight: 700, letterSpacing: '-0.06em', whiteSpace: 'nowrap' }}>
                        E—COMMERCE<Box component="span" sx={{ color: 'secondary.main' }}>.</Box>
                    </Typography>
                    <Stack component="nav" aria-label={t('nav.mainNavigation')} direction="row" spacing={4} sx={{ display: { xs: 'none', md: 'flex' } }}>
                        {midLinks.map(link => (
                            <Typography key={link.path} component={NavLink} to={link.path} variant="body2"
                                sx={{ color: 'text.secondary', textDecoration: 'none', fontWeight: 500, py: 1, borderBottom: '2px solid transparent', '&:hover': { color: 'text.primary' }, '&.active': { color: 'text.primary', borderBottomColor: 'secondary.main' } }}>
                                {t(link.titleKey)}
                            </Typography>
                        ))}
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <LanguageSwitcher />
                        <Tooltip title={darkMode ? t('nav.switchLight') : t('nav.switchDark')}>
                            <IconButton color="inherit" aria-label={darkMode ? t('nav.switchLight') : t('nav.switchDark')} onClick={() => dispatch(setDarkMode())}>
                                {darkMode ? <LightModeOutlined sx={{ fontSize: 21 }} /> : <DarkModeOutlined sx={{ fontSize: 21 }} />}
                            </IconButton>
                        </Tooltip>
                        <IconButton color="inherit" component={NavLink} to="/basket" aria-label={t('nav.shoppingBag', { count: itemCount })} sx={{ border: 1, borderColor: 'divider', borderRadius: 1.5, width: 44, height: 44 }}>
                            <Badge badgeContent={itemCount} color="secondary" sx={{ '& .MuiBadge-badge': { fontSize: 10 } }}>
                                <ShoppingBagOutlined sx={{ fontSize: 22 }} />
                            </Badge>
                        </IconButton>
                        {user ? (
                            <UserMenu user={user} />
                        ) : (
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                <Button component={NavLink} to="/login" color="inherit" size="small">{t('nav.signIn')}</Button>
                                <Button component={NavLink} to="/register" variant="outlined" color="inherit" size="small"
                                    sx={{ borderColor: 'divider' }}>{t('nav.register')}</Button>
                            </Stack>
                        )}
                    </Stack>
                </Toolbar>
                <Stack component="nav" aria-label={t('nav.mobileNavigation')} direction="row" spacing={3}
                    sx={{ display: { xs: 'flex', md: 'none' }, pb: 1.5, alignItems: 'center' }}>
                    {midLinks.map(link => (
                        <Typography key={link.path} component={NavLink} to={link.path} variant="body2"
                            sx={{ color: 'text.secondary', textDecoration: 'none', fontWeight: 500, '&.active': { color: 'text.primary', textDecoration: 'underline', textUnderlineOffset: 6 } }}>
                            {t(link.titleKey)}
                        </Typography>
                    ))}
                    <ArrowOutward sx={{ ml: 'auto !important', fontSize: 16, color: 'text.secondary' }} />
                </Stack>
            </Container>
            <Box sx={{ position: 'absolute', bottom: -2, left: 0, right: 0, height: 2 }}>
                {isLoading && <LinearProgress color="secondary" sx={{ height: 2 }} />}
            </Box>
        </AppBar>
    );
}
