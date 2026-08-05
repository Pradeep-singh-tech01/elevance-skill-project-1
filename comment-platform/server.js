const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Comment Platform backend is healthy.');
});

let comments = [];

app.get('/api/comments', (req, res) => {
  res.json(comments);
});

app.post('/api/comments', (req, res) => {
  const { text, cityName } = req.body;

  if (!text || !cityName) {
    return res.status(400).json({ success: false, message: "Comment text and city name are required." });
  }

  const specialCharPattern = /[^a-zA-Z0-9\s.,!?'-]/;
  if (specialCharPattern.test(text)) {
    return res.status(400).json({ 
      success: false, 
      message: "Comment blocked! Special characters are not allowed to maintain a clean environment." 
    });
  }

  const newComment = {
    id: Date.now().toString(),
    text: text,
    cityName: cityName,
    likes: 0,
    dislikes: 0,
    createdAt: new Date().toLocaleTimeString()
  };

  comments.unshift(newComment); // Add to top
  res.json({ success: true, message: "Comment posted successfully!", comments });
});

app.post('/api/comments/:id/react', (req, res) => {
  const commentId = req.params.id;
  const { type } = req.body; // 'like' or 'dislike'

  const index = comments.findIndex(c => c.id === commentId);
  if (index === -1) return res.status(404).json({ error: "Comment not found" });

  if (type === 'like') {
    comments[index].likes += 1;
  } else if (type === 'dislike') {
    comments[index].dislikes += 1;
    if (comments[index].dislikes >= 2) {
      comments.splice(index, 1);
      return res.json({ success: true, message: "Comment automatically removed due to 2 dislikes.", comments });
    }
  }

  res.json({ success: true, comments });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
