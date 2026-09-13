import express from 'express';
const app = express();
const PORT = 3050;

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(PORT, () => {
  console.log(`Test server running on http://localhost:${PORT}`);
});
