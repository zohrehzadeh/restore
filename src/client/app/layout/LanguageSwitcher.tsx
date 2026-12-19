import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { normalizeLanguage } from '../../src/i18n';

export default function LanguageSwitcher() {
    const { i18n, t } = useTranslation();
    const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);
    const nextLanguage = language === 'en' ? 'fr' : 'en';

    const changeLanguage = () => {
        window.localStorage.setItem('app-language', nextLanguage);
        void i18n.changeLanguage(nextLanguage);
    };

    return (
        <Typography
            component="button"
            type="button"
            onClick={changeLanguage}
            aria-label={t('language.select')}
            sx={{
                background: 'none',
                border: 'none',
                p: 0,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '0.85rem',
                fontWeight: 500,
                color: 'text.secondary',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'none', color: 'text.secondary' }
            }}
        >
            {nextLanguage === 'fr' ? 'Français' : 'English'}
        </Typography>
    );
}
