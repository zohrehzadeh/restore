import type { BasketItem } from '../../app/models/basket';
import { formatCurrency } from '../../src/i18n/format';

export const currencyFormat = formatCurrency;

export const getBasketTotals = (items: BasketItem[]) => {
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const delivery = subtotal > 0 && subtotal < 10000 ? 500 : 0;
    return { subtotal, delivery, total: subtotal + delivery };
};
