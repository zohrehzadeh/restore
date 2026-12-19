import { useSyncExternalStore } from 'react';

export type ConsentCategories = {
    essential: true;
    analytics: boolean;
    marketing: boolean;
};

export type ConsentRecord = ConsentCategories & {
    version: number;
    timestamp: string;
};

export const CONSENT_VERSION = 1;
const STORAGE_KEY = 'cookie-consent';

const listeners = new Set<() => void>();

const emit = () => listeners.forEach(listener => listener());

const parse = (raw: string | null): ConsentRecord | null => {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as Partial<ConsentRecord>;
        if (parsed.version !== CONSENT_VERSION) return null;
        return {
            version: CONSENT_VERSION,
            timestamp: typeof parsed.timestamp === 'string' ? parsed.timestamp : new Date().toISOString(),
            essential: true,
            analytics: parsed.analytics === true,
            marketing: parsed.marketing === true
        };
    } catch {
        return null;
    }
};

let cachedRaw: string | null | undefined;
let cachedRecord: ConsentRecord | null = null;

const getSnapshot = (): ConsentRecord | null => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
        cachedRaw = raw;
        cachedRecord = parse(raw);
    }
    return cachedRecord;
};

export const getConsent = (): ConsentRecord | null => getSnapshot();

export const saveConsent = (categories: Pick<ConsentCategories, 'analytics' | 'marketing'>): ConsentRecord => {
    const record: ConsentRecord = {
        version: CONSENT_VERSION,
        timestamp: new Date().toISOString(),
        essential: true,
        analytics: categories.analytics,
        marketing: categories.marketing
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    emit();
    return record;
};

export const hasConsent = (category: keyof Pick<ConsentCategories, 'analytics' | 'marketing'>): boolean =>
    getConsent()?.[category] === true;

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const useConsent = (): ConsentRecord | null =>
    useSyncExternalStore(subscribe, getSnapshot, () => null);

export const openCookiePreferences = () => window.dispatchEvent(new Event('open-cookie-preferences'));
