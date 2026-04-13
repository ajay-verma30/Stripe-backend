const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Orders');

const createCheckOutSession = async (req, res) => {
    try {
        const { product, userId } = req.body;

        const order = await Order.findOne({
            productId: product.id,
            userId: userId || 'guest',
            paymentStatus: 'pending'
        })

        if(!order){
        const order = await Order.create({
            productId: product.id,
            productName: product.title,
            quantity: 1,
            totalPrice: product.price,
            userId: userId || 'guest',
            paymentStatus: 'pending',
            orderStatus: 'in-progress',
            stripeSessionId: null 
        });
    }
      if (order.stripeSessionId) {
            return res.json({
                url: `https://checkout.stripe.com/pay/${order.stripeSessionId}`
            });
        }

        const idempotencyKey = order._id.toString();

        const session = await stripe.checkout.sessions.create(
            {
                payment_method_types: ['card'],
                line_items: [
                    {
                        price_data: {
                            currency: 'usd',
                            product_data: {
                                name: product.title
                            },
                            unit_amount: Math.round(product.price * 100)
                        },
                        quantity: 1,
                    }
                ],
                mode: 'payment',

                metadata: {
                    orderId: order._id.toString(),
                    productId: product.id.toString(),
                    productName: product.title,
                    quantity: '1',
                    userId: userId || 'guest'
                },

                success_url: 'http://localhost:3000/success',
                cancel_url: 'http://localhost:3000/cancel'
            },
            {
                idempotencyKey
            }
        );

        order.stripeSessionId = session.id;
        await order.save();

        // 5. Return URL
        res.json({ url: session.url });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

module.exports = { createCheckOutSession };