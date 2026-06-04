import express from 'express';

const app = express();
// Cloud Run injects a custom PORT variable, so this line is vital!
const PORT = process.env.PORT || 8080;

app.get('/', (req, res) => {
    res.send('Hello from Node.js on Cloud Run via Antigravity!');
});

app.listen(PORT, () => {
    console.log(`Server is happily spinning on port ${PORT}`);
});