using API.Enteties;
using Stripe;

namespace API.Services
{
    public class PaymentsService(IConfiguration config)
    {
        private static readonly string[] UpdatableStatuses =
            ["requires_payment_method", "requires_confirmation", "requires_action"];

        private PaymentIntentService CreateService()
        {
            var secretKey = config["StripeSettings:SecretKey"];

            if (string.IsNullOrWhiteSpace(secretKey))
                throw new InvalidOperationException("Stripe secret key is not configured.");

            return new PaymentIntentService(new StripeClient(secretKey));
        }

        public async Task<PaymentIntent?> GetPaymentIntent(string paymentIntentId)
        {
            try
            {
                return await CreateService().GetAsync(paymentIntentId);
            }
            catch (StripeException)
            {
                return null;
            }
        }

        public async Task<bool> IsPaymentIntentSucceeded(string paymentIntentId) =>
            (await GetPaymentIntent(paymentIntentId))?.Status == "succeeded";

        public async Task<Refund> RefundPaymentIntent(string paymentIntentId, string idempotencyKey)
        {
            var secretKey = config["StripeSettings:SecretKey"];
            if (string.IsNullOrWhiteSpace(secretKey))
                throw new InvalidOperationException("Stripe secret key is not configured.");

            var service = new RefundService(new StripeClient(secretKey));
            return await service.CreateAsync(
                new RefundCreateOptions { PaymentIntent = paymentIntentId },
                new RequestOptions { IdempotencyKey = idempotencyKey });
        }

        public async Task<PaymentIntent> CreateOrUpdatePaymentIntent(Basket basket)
        {
            var service = CreateService();
            var subtotal = basket.Items.Sum(item => item.Product.Price * item.Quantity);
            var deliveryFee = subtotal >= 10000 ? 0 : 500;
            var amount = subtotal + deliveryFee;

            if (!string.IsNullOrWhiteSpace(basket.PaymentIntentId))
            {
                PaymentIntent? existing = null;
                try
                {
                    existing = await service.GetAsync(basket.PaymentIntentId);
                }
                catch (StripeException)
                {
                    existing = null;
                }

                if (existing != null && UpdatableStatuses.Contains(existing.Status))
                {
                    return await service.UpdateAsync(
                        basket.PaymentIntentId,
                        new PaymentIntentUpdateOptions
                        {
                            Amount = amount,
                            AllowedPaymentMethodTypes = ["card"]
                        });
                }
            }

            return await service.CreateAsync(new PaymentIntentCreateOptions
            {
                Amount = amount,
                Currency = "usd",
                AllowedPaymentMethodTypes = ["card"]
            });
        }
    }
}