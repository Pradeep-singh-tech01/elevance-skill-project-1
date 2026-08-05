const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Theme Auth Platform backend is healthy.');
});

const southIndianStates = ["tamil nadu", "kerala", "karnataka", "andhra pradesh", "telangana"];

app.post('/api/login', (req, res) => {
  const { email, mobile, state, clientHour, clientMinute } = req.body;
  
  const normalizedState = state ? state.toLowerCase().trim() : "";
  const isSouthIndia = southIndianStates.includes(normalizedState);

  let theme = "dark";
  if (isSouthIndia && clientHour >= 10 && clientHour < 12) {
    theme = "light";
  }

  let authType = isSouthIndia ? "email" : "mobile";
  let targetContact = isSouthIndia ? email : mobile;

  const mockOtp = Math.floor(1000 + Math.random() * 9000);
  console.log(`[OTP SYSTEM] Sending ${authType} OTP (${mockOtp}) to ${targetContact}`);

  res.json({
    success: true,
    theme: theme,
    authType: authType,
    message: `OTP sent successfully to your ${authType}!`
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
