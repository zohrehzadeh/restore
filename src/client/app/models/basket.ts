export type BasketItem = {
    productId: number;
    name: string;
    price: number;
    pictureUrl: string;
    brand: string;
    type: string;
    quantity: number;
};

export type Basket = {
    basketId: string;
    paymentIntentId?: string | null;
    clientSecret?: string | null;
    items: BasketItem[];
};
