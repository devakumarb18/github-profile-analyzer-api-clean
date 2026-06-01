require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { initializeDatabase } = require('./config/db');
const profileRoutes = require('./routes/profileRoutes');
const errorHandler = require('./middleware/errorHandler');
const apiLimiter = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 3000;

// Security and Logging Middleware
app.use(helmet()); // Set security HTTP headers
app.use(cors()); // Enable CORS
app.use(morgan('dev')); // HTTP request logger

// Rate limiting
app.use('/api/', apiLimiter);

// Body Parser
app.use(express.json());

// Routes
app.use('/api', profileRoutes);

// Base route
app.get('/', (req, res) => {
    res.send('Welcome to the GitHub Profile Analyzer API');
});

// Error handling middleware
app.use(errorHandler);

// Initialize DB and start server
const startServer = async () => {
    try {
        await initializeDatabase();
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
