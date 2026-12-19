import { Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../../app/api/accountApi';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createLoginSchema } from '../../src/lib/loginSchema';
import type { LoginSchema } from '../../src/lib/loginSchema';

export default function LoginForm() {
    const [login, { isLoading }] = useLoginMutation();
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const schema = createLoginSchema({
        emailInvalid: t('validation.emailInvalid'),
        passwordMin: t('validation.passwordMin')
    });
    const { register, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
        mode: 'all',
        resolver: zodResolver(schema)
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
                        <Typography variant="h4" component="h1">{t('auth.signInTitle')}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {t('auth.signInSubtitle')}
                        </Typography>
                    </Box>
                    <TextField label={t('common.email')} type="email" required fullWidth autoComplete="email"
                        {...register('email')}
                        error={!!errors.email}
                        helperText={errors.email?.message} />
                    <TextField label={t('auth.password')} type="password" required fullWidth autoComplete="current-password"
                        {...register('password')}
                        error={!!errors.password}
                        helperText={errors.password?.message} />
                    <Button type="submit" variant="contained" size="large" disabled={isLoading}>
                        {isLoading ? t('auth.signingIn') : t('auth.signInTitle')}
                    </Button>
                    <Typography variant="body2" color="text.secondary">
                        {t('auth.noAccount')}{' '}
                        <Link component={RouterLink} to="/register" color="secondary.main">{t('auth.createOne')}</Link>
                    </Typography>
                </Stack>
            </Paper>
        </Box>
    );
}
