using API.Enteties;
using Stripe;

namespace API.Services
{
    public class PaymentsService(IConfiguration config)
    {
        public async Task<PaymentIntent> CreateOrUpdatePaymentIntent(Basket basket)
        {
            var secretKey = config["StripeSettings:SecretKey"];

            if (string.IsNullOrWhiteSpace(secretKey))
                throw new InvalidOperationException("Stripe secret key is not configured.");

            var client = new StripeClient(secretKey);
            var service = new PaymentIntentService(client);

            var subtotal = basket.Items.Sum(item => item.Product.Price * item.Quantity);
            var deliveryFee = subtotal >= 10000 ? 0 : 500;
            var amount = subtotal + deliveryFee;

            if (string.IsNullOrWhiteSpace(basket.PaymentIntentId))
            {
                return await service.CreateAsync(new PaymentIntentCreateOptions
                {
                    Amount = amount,
                    Currency = "usd",
                    AutomaticPaymentMethods = new PaymentIntentAutomaticPaymentMethodsOptions
                    {
                        Enabled = true
                    }
                });
            }

            return await service.UpdateAsync(
                basket.PaymentIntentId,
                new PaymentIntentUpdateOptions
                {
                    Amount = amount
                });
        }
    }
}