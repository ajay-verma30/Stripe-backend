const express = require('express');
const router = express.Router();

const { createCheckOutSession } = require('../controller/checkout.controller');

router.post('/create-checkout-session', createCheckOutSession);

module.exports = router;