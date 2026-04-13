const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();

const {connectDB} = require('./db/conn');

const userRoute = require('./routes/user.routes');
// const paymentRoutes = require('./routes/payment.routes');
const webhookRoutes = require('./routes/webhook.routes');
const checkoutRoutes = require('./routes/checkout.routes');

app.use('/webhook', express.raw({ type: 'application/json' }), webhookRoutes);
app.use(express.json());
app.use(cors());

app.use('/v1/api/auth', userRoute);
// app.use('/v1/api/payment', paymentRoutes);
app.use('/v1/api/checkout', checkoutRoutes);

const port = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await connectDB();

    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });

  } catch (err) {
    console.error("Failed to start server ❌", err);
    process.exit(1);
  }
};

startServer();