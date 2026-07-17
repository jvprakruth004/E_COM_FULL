const express = require('express');
const cors = require('cors');
const path = require('path');

const errorHandler = require('./middleware/errorHandler');
const apiRoutes = require('./routes');
const adminApiIndex = require('./routes/adminApiIndex');

const app = express();

app.use(cors());
app.use(express.json());

// ✅ Serve frontend
app.use(express.static(path.join(__dirname, '../client')));

// ✅ Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ✅ Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// API routes
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', apiRoutes);
app.use('/api', adminApiIndex);

// Error handler
app.use(errorHandler);

module.exports = app;