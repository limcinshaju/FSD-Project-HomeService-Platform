const express = require('express');
const app = express();
app.use(require('cors')());
app.use(express.json());

// Simple test routes
app.get('/', (req, res) => {
  res.json({ message: 'Server is working!' });
});

app.post('/api/login', (req, res) => {
  res.json({
    success: true,
    token: 'test-token',
    user: { id: '1', name: 'Admin', email: 'admin@test.com', role: 'admin' }
  });
});

app.listen(5000, () => console.log('✅ Test server running on port 5000'));