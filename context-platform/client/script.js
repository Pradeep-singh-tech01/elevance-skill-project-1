const API_URL = 'http://localhost:5000/api';

async function handleLogin() {
  const email = document.getElementById('emailInput').value;
  const mobile = document.getElementById('mobileInput').value;
  const state = document.getElementById('stateInput').value;

  if (!state) {
    alert("Please enter your state to verify location parameters.");
    return;
  }

  const now = new Date();
  const clientHour = now.getHours();
  const clientMinute = now.getMinutes();

  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, mobile, state, clientHour, clientMinute })
    });

    const data = await res.json();
    if (data.success) {
      document.documentElement.setAttribute('data-theme', data.theme);
      
      document.getElementById('loginCard').style.display = 'none';
      const dash = document.getElementById('dashboardCard');
      dash.style.display = 'flex';
      
      document.getElementById('welcomeMsg').innerText = `Login Successful via ${data.authType.toUpperCase()} OTP!`;
      document.getElementById('themeInfo').innerText = `Dynamic Theme applied: ${data.theme.toUpperCase()} mode (Based on location & time criteria).`;
      
      alert(data.message + ` Check backend console for mock OTP code.`);
    }
  } catch (err) {
    console.error("Login request failed", err);
    alert("Server connection error.");
  }
}
