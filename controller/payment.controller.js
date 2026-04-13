const Stripe = require("stripe");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const createCheckoutSession = async (req, res) => {
  try {
    // const {amount} = req.body;

    // const paymentIntent = await stripe.paymentIntents.create({
    //     amount: amount * 100,
    //     currency: 'usd'
    // });

    // res.send({
    //     clientSecret: paymentIntent.client_secret
    // })

    const { product } = req.body;

    if (!product) {
      return res.status(400).json({ error: "Product missing" });
    }

    console.log("Product received:", product);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: product.title,
            },
            unit_amount: Math.round(product.price * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      metadata: {
        productId: product.id,
        productName: product.title,
        quantity: 1,
        price: product.price,
      },
      success_url: "http://localhost:3000/success",
      cancel_url: "http://localhost:3000/cancel",
    });

    res.json({ url: session.url });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { createCheckoutSession };
