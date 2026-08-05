const express = require('express');
const cors = require('cors');
const Razorpay = require('razorpay');

const app = express();
app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Tier Platform backend is healthy.');
});

const razorpay = new Razorpay({
  key_id: 'rzp_test_YourKeyHere',     // Apni Test Key ID dalein
  key_secret: 'YourSecretKeyHere'    // Apni Test Secret Key dalein
});

let users = {
  "user_123": {
    userId: "user_123",
    email: "user@example.com",
    currentPlan: "Free", // Free, Bronze, Silver, Gold
    watchTimeLimitMinutes: 5
  }
};

app.get('/api/user/:id', (req, res) => {
  const userId = req.params.id;
  if (!users[userId]) {
    users[userId] = { userId, email: "user@example.com", currentPlan: "Free", watchTimeLimitMinutes: 5 };
  }
  res.json(users[userId]);
});

app.post('/api/create-order', async (req, res) => {
  const { plan } = req.body;
  let amount = 0;

  if (plan === 'Bronze') amount = 1000;      // ₹10 in paise
  else if (plan === 'Silver') amount = 5000; // ₹50 in paise
  else if (plan === 'Gold') amount = 10000;  // ₹100 in paise
  else return res.status(400).json({ error: "Invalid plan selected" });

  try {
    const options = {
      amount: amount,
      currency: "INR",
      receipt: `receipt_${plan.toLowerCase()}_` + Date.now()
    };
    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: "Something went wrong while creating payment order" });
  }
});

app.post('/api/verify-payment', (req, res) => {
  const { userId, plan, razorpay_payment_id } = req.body;
  let user = users[userId];

  if (!user || !razorpay_payment_id) {
    return res.status(400).json({ success: false, message: "Verification failed" });
  }

  user.currentPlan = plan;
  if (plan === 'Bronze') user.watchTimeLimitMinutes = 7;
  else if (plan === 'Silver') user.watchTimeLimitMinutes = 10;
  else if (plan === 'Gold') user.watchTimeLimitMinutes = -1; // Unlimited

  console.log(`[EMAIL SYSTEM] Invoice sent to ${user.email}: Successfully upgraded to ${plan} Plan. Payment ID: ${razorpay_payment_id}`);

  res.json({
    success: true,
    message: `Upgraded to ${plan} successfully! Invoice sent to your email.`,
    user
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
