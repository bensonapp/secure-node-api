const express = require('express');
const _ = require('lodash');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP' });
});

// Намеренно оставляем вызов уязвимой версии lodash для демонстрации (например, Prototype Pollution)
app.post('/api/data', express.json(), (req, res) => {
    const payload = req.body;
    const merged = _.merge({}, payload); 
    res.json({ message: 'Data processed', data: merged });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
