const API_URL = 'http://localhost:5000/api';
const currentUserId = 'user_123'; // Mock logged-in user ID

async function fetchUserData() {
  try {
    const res = await fetch(`${API_URL}/user/${currentUserId}`);
    const user = await res.json();
    updateUI(user);
  } catch (err) {
    console.error("Error fetching user data", err);
  }
}

function updateUI(user) {
  const statusBadge = document.getElementById('userStatus');
  const upgradeBtn = document.getElementById('upgradeBtn');
  const downloadsContainer = document.getElementById('downloadsContainer');

  if (user.isPremium) {
    statusBadge.innerText = "PREMIUM USER";
    statusBadge.className = "badge badge-premium";
    upgradeBtn.style.display = "none";
  } else {
    statusBadge.innerText = "FREE USER";
    statusBadge.className = "badge badge-free";
    upgradeBtn.style.display = "inline-block";
  }

  if (user.downloadedVideos.length === 0) {
    downloadsContainer.innerHTML = '<p class="empty-msg">No downloaded videos yet.</p>';
  } else {
    downloadsContainer.innerHTML = user.downloadedVideos.map(item => `
      <div class="download-item">
        <div>
          <strong>${item.title}</strong>
          <div style="font-size: 0.75rem; color: #94a3b8;">Downloaded on: ${item.downloadedAt}</div>
        </div>
        <a href="${item.url}" target="_blank" download="${item.title}">Watch / Re-download</a>
      </div>
    `).join('');
  }
}

async function downloadVideo(title, url) {
  try {
    const res = await fetch(`${API_URL}/download`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUserId, title, url })
    });
    
    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = title;
    anchor.target = "_blank";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    updateUI(data.user);
    alert(`"${title}" downloaded successfully!`);
  } catch (err) {
    console.error(err);
  }
}

async function startPayment() {
  try {
    const orderRes = await fetch(`${API_URL}/create-order`, { method: 'POST' });
    const order = await orderRes.json();

    const options = {
      key: 'rzp_test_YourKeyHere', // Apni Razorpay Key dalein
      amount: order.amount,
      currency: "INR",
      name: "Video Hub Premium",
      description: "Unlimited Downloads Subscription",
      order_id: order.id,
      handler: async function (response) {
        const verifyRes = await fetch(`${API_URL}/verify-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUserId, razorpay_payment_id: response.razorpay_payment_id })
        });
        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          alert("Payment successful! Premium plan activated.");
          updateUI(verifyData.user);
        }
      },
      theme: { color: "#f59e0b" }
    };

    const rzp = new Razorpay(options);
    rzp.open();
  } catch (err) {
    console.error("Payment error", err);
  }
}

document.addEventListener('DOMContentLoaded', fetchUserData);
