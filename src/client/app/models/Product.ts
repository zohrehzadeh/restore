export type Product = {
    id: number;
    name: string;
    description: string;
    price: number;
    pictureUrl: string;
    type: string;
    brand: string;
    quantity: number;
    isActive: boolean;
    deletedAt?: string | null;
  };