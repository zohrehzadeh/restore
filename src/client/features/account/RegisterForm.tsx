import { Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useRegisterMutation } from '../../app/api/accountApi';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createRegisterSchema } from '../../src/lib/registerSchema';
import type { RegisterSchema } from '../../src/lib/registerSchema';

export default function RegisterForm() {
    const [registerAccount, { isLoading }] = useRegisterMutation();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const schema = createRegisterSchema({
        displayNameRequired: t('validation.displayNameRequired'),
        emailInvalid: t('validation.emailInvalid'),
        passwordMin: t('validation.passwordMin')
    });
    const { register, handleSubmit, setError, formState: { errors,isValid } } = useForm<RegisterSchema>({
        mode: 'all',
        resolver: zodResolver(schema)
    });
    const onSubmit = async (data: RegisterSchema) => {
        try {
            await registerAccount(data).unwrap();
            navigate('/login');
        } catch (error) {
            const apiError = error as { message: string };
            if (apiError.message && typeof apiError.message === 'string') {
                const errorArray = apiError.message.split(',');
                errorArray.forEach(e => {
                    if (e.includes('Password')) {
                        setError('password', { message: e });
                    } else if (e.includes('Email')) {
                        setError('email', { message: e });
                    }
                });
            }
        }
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: { xs: 4, md: 8 } }}>
            <Paper component="form" onSubmit={handleSubmit(onSubmit)} variant="outlined"
                sx={{ width: '100%', maxWidth: 420, p: { xs: 3, md: 4 }, borderRadius: 2 }}>
                <Stack spacing={3}>
                    <Box>
                        <Typography variant="h4" component="h1">{t('auth.registerTitle')}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {t('auth.registerSubtitle')}
                        </Typography>
                    </Box>
                    <TextField label={t('auth.displayName')} required fullWidth autoComplete="name"
                        {...register('displayName')}
                        error={!!errors.displayName}
                        helperText={errors.displayName?.message} />
                    <TextField label={t('common.email')} type="email" required fullWidth autoComplete="email"
                        {...register('email')}
                        error={!!errors.email}
                        helperText={errors.email?.message} />
                    <TextField label={t('auth.password')} type="password" required fullWidth autoComplete="new-password"
                        {...register('password')}
                        error={!!errors.password}
                        helperText={errors.password?.message} />
                    <Button type="submit" variant="contained" size="large" disabled={isLoading || !isValid}>
                        {isLoading ? t('auth.creating') : t('auth.registerTitle')}
                    </Button>
                    <Typography variant="body2" color="text.secondary">
                        {t('auth.haveAccount')}{' '}
                        <Link component={RouterLink} to="/login" color="secondary.main">{t('auth.signInTitle')}</Link>
                    </Typography>
                </Stack>
            </Paper>
        </Box>
    );
}
