import { loadStripe } from '@stripe/stripe-js';

const publishableKey = import.meta.env.VITE_STRIPE_PK as string | undefined;
export const stripePromise = publishableKey?.startsWith('pk_') ? loadStripe(publishableKey).catch(() => null) : null;

export const checkoutError = (error: unknown, fallback: string): string => {
    if (error instanceof Error) return error.message;
    if (error && typeof error === 'object' && 'data' in error) {
        const data = error.data;
        if (typeof data === 'string' && !data.trimStart().startsWith('<')) return data;
        if (data && typeof data === 'object' && 'title' in data && typeof data.title === 'string') return data.title;
    }
    return fallback;
};
