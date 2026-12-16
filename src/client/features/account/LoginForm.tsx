import { Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../../app/api/accountApi';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../../src/lib/loginSchema';
import type { LoginSchema } from '../../src/lib/loginSchema';

export default function LoginForm() {
    const [login, { isLoading }] = useLoginMutation();
    const navigate = useNavigate();
    const location = useLocation();
    const { register, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
        mode: 'all',
        resolver: zodResolver(loginSchema)
    });
    const onSubmit = async (data: LoginSchema) => {
        await login(data);
        navigate(location.state?.from || '/catalog', { replace: true });
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: { xs: 4, md: 8 } }}>
            <Paper component="form" onSubmit={handleSubmit(onSubmit)} variant="outlined"
                sx={{ width: '100%', maxWidth: 420, p: { xs: 3, md: 4 }, borderRadius: 2 }}>
                <Stack spacing={3}>
                    <Box>
                        <Typography variant="h4" component="h1">Sign in</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Welcome back. Sign in to your account.
                        </Typography>
                    </Box>
                    <TextField label="Email" type="email" required fullWidth autoComplete="email"
                        {...register('email')}
                        error={!!errors.email}
                        helperText={errors.email?.message} />
                    <TextField label="Password" type="password" required fullWidth autoComplete="current-password"
                        {...register('password')}
                        error={!!errors.password}
                        helperText={errors.password?.message} />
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
