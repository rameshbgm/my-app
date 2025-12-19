const express = require('express');
const app = express();
const PORT = process.env.PORT || 30003;

app.get('/', (req, res) => {
    res.json({
        status: 'success',
        message: 'Hello from Jenkins CI/CD Pipeline!',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

app.get('/health', (req, res) => {
    res.json({ status: 'healthy' });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
