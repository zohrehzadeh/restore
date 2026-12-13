
import { DarkMode, LightMode } from "@mui/icons-material";
import { AppBar, IconButton, Toolbar, Typography } from "@mui/material";

type NavBarProps = {
    mode: 'light' | 'dark';
    toggleMode: () => void;
};

export default function NavBar({ mode, toggleMode }: NavBarProps) {
  return (
    <AppBar position="fixed">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>E-Commerce</Typography>
        <IconButton color="inherit" onClick={toggleMode}>
          {mode === 'dark' ? <LightMode sx={{ color: 'yellow' }} /> : <DarkMode sx={{ color: 'silver' }} />}
        </IconButton>
      </Toolbar>
    </AppBar>
  )
}