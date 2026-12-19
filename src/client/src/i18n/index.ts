import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { en } from './en';
import { fr } from './fr';

export type AppLanguage = 'en' | 'fr';

export const normalizeLanguage = (language?: string | null): AppLanguage =>
    language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';

export const intlLocale = (language?: string | null) =>
    normalizeLanguage(language) === 'fr' ? 'fr-FR' : 'en-US';

const setDocumentLanguage = (language?: string | null) => {
    document.documentElement.lang = normalizeLanguage(language);
};

void i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: { en, fr },
        supportedLngs: ['en', 'fr'],
        nonExplicitSupportedLngs: true,
        fallbackLng: 'en',
        load: 'languageOnly',
        interpolation: { escapeValue: false },
        detection: {
            order: ['localStorage', 'navigator'],
            lookupLocalStorage: 'app-language',
            caches: ['localStorage']
        },
        react: { useSuspense: false },
        returnEmptyString: false
    });

setDocumentLanguage(i18n.resolvedLanguage);
i18n.on('languageChanged', setDocumentLanguage);

export default i18n;
