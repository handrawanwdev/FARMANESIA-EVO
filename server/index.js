const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const dotenv = require('dotenv');
const { testConnection } = require('./database/connection');

// Load environment variables
dotenv.config();

// Create Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(helmet()); // Security headers
app.use(cors()); // CORS configuration
app.use(morgan('dev')); // Logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Test database connection
testConnection()
  .then(connected => {
    if (!connected) {
      console.error('Unable to connect to database. Server starting with limited functionality.');
    }
  })
  .catch(err => {
    console.error('Database connection test failed:', err);
  });

// API Routes
app.use('/api/inventory', require('./api/inventory'));
app.use('/api/purchasing', require('./api/purchasing/orders'));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Farmanesia EVO API Server',
    version: '1.0.0',
    status: 'running'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'production' ? undefined : err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
