const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Orders');

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

const handleWebhook = async (req, res) => {
    let event;

    try {
        const sig = req.headers['stripe-signature'];

        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            endpointSecret
        );
    } catch (err) {
        console.log("Webhook Error:", err.message);
        return res.sendStatus(400);
    }

    // 🔥 Payment Success
    if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    try {
        const updated = await Order.findOneAndUpdate(
            {
                stripeSessionId: session.id,
                paymentStatus: { $ne: "paid" }
            },
            {
                paymentStatus: 'paid',
                userEmail: session.customer_details?.email
            },
            { new: true }
        );

        if (!updated) {
            console.log("⚠️ Order already processed or not found");
            return;
        }

        console.log("✅ Order status updated");

    } catch (err) {
        console.error("DB Error:", err.message);
    }
}

res.status(200).json({ received: true });
}
module.exports = { handleWebhook };