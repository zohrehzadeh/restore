import { Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../../app/api/accountApi';

export default function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [login, { isLoading }] = useLoginMutation();
    const navigate = useNavigate();

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const result = await login({ email, password });
        if (!('error' in result)) navigate('/');
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: { xs: 4, md: 8 } }}>
            <Paper component="form" onSubmit={handleSubmit} variant="outlined"
                sx={{ width: '100%', maxWidth: 420, p: { xs: 3, md: 4 }, borderRadius: 2 }}>
                <Stack spacing={3}>
                    <Box>
                        <Typography variant="h4" component="h1">Sign in</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Welcome back. Sign in to your account.
                        </Typography>
                    </Box>
                    <TextField label="Email" type="email" required fullWidth autoComplete="email"
                        value={email} onChange={e => setEmail(e.target.value)} />
                    <TextField label="Password" type="password" required fullWidth autoComplete="current-password"
                        value={password} onChange={e => setPassword(e.target.value)} />
                    <Button type="submit" variant="contained" size="large" disabled={isLoading}>
                        {isLoading ? 'Signing in…' : 'Sign in'}
                    </Button>
                    <Typography variant="body2" color="text.secondary">
                        No account yet?{' '}
                        <Link component={RouterLink} to="/register" color="secondary.main">Create one</Link>
                    </Typography>
                </Stack>
            </Paper>
        </Box>
    );
}
