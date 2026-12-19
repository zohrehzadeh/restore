using API.Enteties.OrderAggregate;

namespace API.DTOs;

public class UpdateOrderStatusDto
{
    public OrderStatus Status { get; set; }
}
