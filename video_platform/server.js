const express = require('express');
const cors = require('cors');
const Razorpay = require('razorpay');

const app = express();
app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Video Platform backend is healthy.');
});

const razorpay = new Razorpay({
  key_id: 'rzp_test_YourKeyHere',     // Apni Test Key ID dalein
  key_secret: 'YourSecretKeyHere'    // Apni Test Secret Key dalein
});

let users = {
  "user_123": {
    userId: "user_123",
    isPremium: false,
    lastDownloadDate: "",
    dailyDownloadCount: 0,
    downloadedVideos: []
  }
};

app.get('/api/user/:id', (req, res) => {
  const userId = req.params.id;
  if (!users[userId]) {
    users[userId] = { userId, isPremium: false, lastDownloadDate: '', dailyDownloadCount: 0, downloadedVideos: [] };
  }
  
  const today = new Date().toISOString().split('T')[0];
  if (users[userId].lastDownloadDate !== today) {
    users[userId].lastDownloadDate = today;
    users[userId].dailyDownloadCount = 0;
  }
  
  res.json(users[userId]);
});

app.post('/api/create-order', async (req, res) => {
  try {
    const options = {
      amount: 19900, // Amount in paise (₹199)
      currency: "INR",
      receipt: "receipt_order_" + Date.now()
    };
    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: "Something went wrong with payment creation" });
  }
});

app.post('/api/verify-payment', (req, res) => {
  const { userId, razorpay_payment_id } = req.body;
  
  if (razorpay_payment_id && users[userId]) {
    users[userId].isPremium = true;
    return res.json({ success: true, message: "Upgraded to Premium successfully!", user: users[userId] });
  }
  res.status(400).json({ success: false, message: "Payment verification failed" });
});

app.post('/api/download', (req, res) => {
  const { userId, title, url } = req.body;
  let user = users[userId];

  if (!user) return res.status(404).json({ error: "User not found" });

  const today = new Date().toISOString().split('T')[0];
  if (user.lastDownloadDate !== today) {
    user.lastDownloadDate = today;
    user.dailyDownloadCount = 0;
  }

  if (!user.isPremium && user.dailyDownloadCount >= 1) {
    return res.status(403).json({ error: "Daily download limit reached for Free plan. Please upgrade to Premium!" });
  }

  user.dailyDownloadCount += 1;
  user.downloadedVideos.push({
    title,
    url,
    downloadedAt: new Date().toLocaleString()
  });

  res.json({ success: true, user });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
