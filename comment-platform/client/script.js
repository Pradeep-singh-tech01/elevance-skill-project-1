const API_URL = 'http://localhost:5000/api';
let allComments = [];

async function fetchComments() {
  try {
    const res = await fetch(`${API_URL}/comments`);
    allComments = await res.json();
    renderComments();
  } catch (err) {
    console.error("Error fetching comments", err);
  }
}

async function postComment() {
  const text = document.getElementById('commentInput').value.trim();
  const cityName = document.getElementById('cityNameInput').value.trim();

  if (!text || !cityName) {
    alert("Please enter both your city name and comment text.");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, cityName })
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.message);
      return;
    }

    document.getElementById('commentInput').value = '';
    allComments = data.comments;
    renderComments();
    alert(data.message);
  } catch (err) {
    console.error("Error posting comment", err);
  }
}

async function handleReaction(commentId, type) {
  try {
    const res = await fetch(`${API_URL}/comments/${commentId}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type })
    });

    const data = await res.json();
    if (data.success && data.message) {
      alert(data.message);
    }
    allComments = data.comments;
    renderComments();
  } catch (err) {
    console.error("Error reacting to comment", err);
  }
}

function translateText(text, targetLang) {
  if (targetLang === 'none') return text;
  return `[Translated to ${targetLang.toUpperCase()}]: ${text}`;
}

function renderComments() {
  const container = document.getElementById('commentsList');
  const targetLang = document.getElementById('targetLanguage').value;

  if (allComments.length === 0) {
    container.innerHTML = '<p class="empty-msg">No comments yet. Be the first to comment!</p>';
    return;
  }

  container.innerHTML = allComments.map(comment => {
    const displayedText = translateText(comment.text, targetLang);
    return `
      <div class="comment-card">
        <div class="comment-header">
          <span>📍 <strong>${comment.cityName}</strong></span>
          <span>${comment.createdAt}</span>
        </div>
        <div class="comment-body">${displayedText}</div>
        <div class="comment-actions">
          <button class="action-btn" onclick="handleReaction('${comment.id}', 'like')">👍 Like (${comment.likes})</button>
          <button class="action-btn" onclick="handleReaction('${comment.id}', 'dislike')" style="color: #ef4444;">👎 Dislike (${comment.dislikes})</button>
        </div>
      </div>
    `;
  }).join('');
}

document.addEventListener('DOMContentLoaded', fetchComments);
