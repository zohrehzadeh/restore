
import { DarkMode, LightMode, ShoppingCart } from "@mui/icons-material";
import { AppBar, Badge, Box, IconButton, LinearProgress, ListItem, Toolbar, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/store";
import { setDarkMode } from "./uiSlice";

const midLinks = [
    // { title: 'Home', path: '/' },
    { title: 'Catalog', path: '/catalog' },
    { title: 'About', path: '/about' },
    { title: 'Contact', path: '/contact' },
];

const rightLinks = [
    { title: 'Login', path: '/login' },
    { title: 'Register', path: '/register' },
];
const linkSX = {
    color: 'inherit',
    typography: 'subtitle2',
    width: 'auto',
    textDecoration: 'none',
    '&:hover': { color: 'grey.500' },
    '&.active': { color: '#baecf9' }
};
export default function NavBar() {
    const { isLoading, darkMode } = useAppSelector(state => state.ui);
    const dispatch = useAppDispatch();

    return (
        <AppBar position="fixed">
            <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                    <Typography component={NavLink} to="/" sx={{ color: 'inherit', typography: 'h6', textDecoration: 'none', '&:hover': { color: 'grey.500' } }}>E-Commerce</Typography>
                    <IconButton color="inherit" onClick={() => dispatch(setDarkMode())}>
                        {darkMode ? <LightMode sx={{ color: 'yellow' }} /> : <DarkMode sx={{ color: 'silver' }} />}
                    </IconButton>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    {midLinks.map((link) => (
                        <ListItem key={link.path} component={NavLink} to={link.path} sx={linkSX} >
                            {link.title}
                        </ListItem>
                    ))}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flex: 1 }}>
                    <IconButton color="inherit">
                        <Badge badgeContent={5} color="secondary">
                            <ShoppingCart />
                        </Badge>
                    </IconButton>
                    {rightLinks.map((link) => (
                        <ListItem key={link.path} component={NavLink} to={link.path}
                            sx={linkSX} >
                            {link.title}
                        </ListItem>
                    ))}
                </Box>
            </Toolbar>
            {isLoading && <LinearProgress color="secondary" />}
        </AppBar>
    )
}