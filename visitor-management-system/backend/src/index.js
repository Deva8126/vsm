const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const authRoutes = require('./routes/authRoutes');
const visitorRoutes = require('./routes/visitorRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Configure JSON body parser limits to handle large base64 webcam photo data
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Serve static assets (such as visitor photos uploaded in fallback/local mode)
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));
app.use(express.static(path.join(__dirname, '../public')));

// Root route for API health-check
app.get('/', (req, res) => {
  res.json({ message: 'VMS API Server is running', mode: process.env.GOOGLE_SERVICE_ACCOUNT_JSON ? 'Google Sheets/Drive' : 'Mock/Local' });
});

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/visitors', visitorRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]:', err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(` Visitor Management System Server is online`);
  console.log(` Running on: http://localhost:${PORT}`);
  console.log(` Environment Mode: ${process.env.GOOGLE_SERVICE_ACCOUNT_JSON ? 'PRODUCTION GOOGLE INTEGRATION' : 'LOCAL FALLBACK STORAGE'}`);
  console.log(`===================================================`);
});
