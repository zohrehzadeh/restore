import type { BasketItem } from '../../app/models/basket';

export const currencyFormat = (amount: number) => new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD'
}).format(amount / 100);

export const getBasketTotals = (items: BasketItem[]) => {
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const delivery = subtotal > 0 && subtotal < 10000 ? 500 : 0;
    return { subtotal, delivery, total: subtotal + delivery };
};
