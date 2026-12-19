namespace API.Enteties.OrderAggregate
{
    public enum OrderStatus
    {
        Pending,
        PaymentReceived,
        PaymentFailed,
        PaymentMismatch,
        Processing,
        Shipped,
        Delivered,
        Cancelled,
        Refunded
    }
}