const API_URL = 'http://localhost:5000/api';
const currentUserId = 'user_123';
let currentUserData = null;
let watchTimer = null;
let secondsWatched = 0;

async function fetchUserData() {
  try {
    const res = await fetch(`${API_URL}/user/${currentUserId}`);
    currentUserData = await res.json();
    updateUI();
    startWatchTracker();
  } catch (err) {
    console.error("Error loading user profile", err);
  }
}

function updateUI() {
  const badge = document.getElementById('userPlanBadge');
  badge.innerText = `${currentUserData.currentPlan.toUpperCase()} PLAN`;
  badge.className = `badge badge-${currentUserData.currentPlan.toLowerCase()}`;
  
  const timerBox = document.getElementById('timerDisplay');
  if (currentUserData.watchTimeLimitMinutes === -1) {
    timerBox.innerText = "Watching Time: Unlimited (Gold Plan Active)";
  } else {
    timerBox.innerText = `Watch Limit: ${currentUserData.watchTimeLimitMinutes} minutes max`;
  }
}

function startWatchTracker() {
  const video = document.getElementById('mainVideo');
  
  video.addEventListener('play', () => {
    if (watchTimer) clearInterval(watchTimer);
    
    watchTimer = setInterval(() => {
      if (!video.paused) {
        secondsWatched++;
        const limitSeconds = currentUserData.watchTimeLimitMinutes * 60;

        if (currentUserData.watchTimeLimitMinutes !== -1 && secondsWatched >= limitSeconds) {
          video.pause();
          clearInterval(watchTimer);
          alert(`Your ${currentUserData.currentPlan} plan limit of ${currentUserData.watchTimeLimitMinutes} minutes has reached. Please upgrade your plan to continue watching!`);
        }
      }
    }, 1000);
  });
}

async function startUpgrade(planName, amountInINR) {
  try {
    const orderRes = await fetch(`${API_URL}/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: planName })
    });
    const order = await orderRes.json();

    const options = {
      key: 'rzp_test_YourKeyHere', // Apni Razorpay Test Key dalein
      amount: order.amount,
      currency: "INR",
      name: `Video Hub - ${planName} Plan`,
      description: `Upgrade to ${planName} Access`,
      order_id: order.id,
      handler: async function (response) {
        const verifyRes = await fetch(`${API_URL}/verify-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUserId,
            plan: planName,
            razorpay_payment_id: response.razorpay_payment_id
          })
        });
        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          alert(`${verifyData.message}\n(Check backend console for email invoice trigger simulation)`);
          currentUserData = verifyData.user;
          secondsWatched = 0; // Reset timer on upgrade
          updateUI();
        }
      },
      theme: { color: "#3b82f6" }
    };

    const rzp = new Razorpay(options);
    rzp.open();
  } catch (err) {
    console.error("Payment initialization error", err);
  }
}

document.addEventListener('DOMContentLoaded', fetchUserData);
