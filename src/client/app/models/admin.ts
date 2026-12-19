import type { Order } from './order';

export type OrderStatusCount = {
    status: string;
    count: number;
};

export type LowStockProduct = {
    id: number;
    name: string;
    quantity: number;
    pictureUrl: string;
};

export type AdminDashboard = {
    revenue: number;
    statusCounts: OrderStatusCount[];
    lowStockProducts: LowStockProduct[];
    recentOrders: Order[];
    inactiveProductCount: number;
    paymentMismatchCount: number;
    paymentFailedCount: number;
};

export type AdminUser = {
    id: string;
    email: string;
    userName: string;
    roles: string[];
    isLockedOut: boolean;
    lockoutEnd?: string | null;
};

export type AuditLog = {
    id: number;
    actorEmail: string;
    action: string;
    entityName: string;
    entityId: string;
    details?: string | null;
    createdAt: string;
};

export const orderStatusValues: Record<string, number> = {
    Pending: 0,
    PaymentReceived: 1,
    PaymentFailed: 2,
    PaymentMismatch: 3,
    Processing: 4,
    Shipped: 5,
    Delivered: 6,
    Cancelled: 7,
    Refunded: 8
};
