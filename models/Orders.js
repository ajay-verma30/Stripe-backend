const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    productId: {
        type: String,
        required: true
    },
    productName: {
        type: String
    },
    quantity: {
        type: Number,
        default: 1
    },
    totalPrice: {
        type: Number,
        required: true
    },

    userId: {
        type: String
    },
    userEmail: {
        type: String
    },

    stripeSessionId: {
        type: String
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    },

    orderStatus: {
        type: String,
        enum: ['in-progress', 'delivered', 'returned', 'cancelled'],
        default: 'in-progress'
    }

}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);