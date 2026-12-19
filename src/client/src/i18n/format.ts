import i18n, { intlLocale } from './index';

export const formatCurrency = (amountInCents: number, language = i18n.resolvedLanguage) =>
    new Intl.NumberFormat(intlLocale(language), {
        style: 'currency',
        currency: 'USD'
    }).format(amountInCents / 100);

export const formatDate = (
    date: string | Date,
    options: Intl.DateTimeFormatOptions,
    language = i18n.resolvedLanguage
) => new Intl.DateTimeFormat(intlLocale(language), options).format(new Date(date));

export const formatDateTime = (date: string | Date, language = i18n.resolvedLanguage) =>
    new Intl.DateTimeFormat(intlLocale(language), {
        dateStyle: 'short',
        timeStyle: 'short'
    }).format(new Date(date));
