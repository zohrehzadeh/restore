import { Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useRegisterMutation } from '../../app/api/accountApi';

export default function RegisterForm() {
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [register, { isLoading }] = useRegisterMutation();
    const navigate = useNavigate();

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const result = await register({ displayName, email, password });
        if (!('error' in result)) navigate('/login');
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: { xs: 4, md: 8 } }}>
            <Paper component="form" onSubmit={handleSubmit} variant="outlined"
                sx={{ width: '100%', maxWidth: 420, p: { xs: 3, md: 4 }, borderRadius: 2 }}>
                <Stack spacing={3}>
                    <Box>
                        <Typography variant="h4" component="h1">Create account</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Join us to start shopping.
                        </Typography>
                    </Box>
                    <TextField label="Display name" fullWidth autoComplete="name"
                        value={displayName} onChange={e => setDisplayName(e.target.value)} />
                    <TextField label="Email" type="email" required fullWidth autoComplete="email"
                        value={email} onChange={e => setEmail(e.target.value)} />
                    <TextField label="Password" type="password" required fullWidth autoComplete="new-password"
                        value={password} onChange={e => setPassword(e.target.value)} />
                    <Button type="submit" variant="contained" size="large" disabled={isLoading}>
                        {isLoading ? 'Creating account…' : 'Create account'}
                    </Button>
                    <Typography variant="body2" color="text.secondary">
                        Already have an account?{' '}
                        <Link component={RouterLink} to="/login" color="secondary.main">Sign in</Link>
                    </Typography>
                </Stack>
            </Paper>
        </Box>
    );
}
