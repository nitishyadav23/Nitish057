const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// CORS configuration - allow all origins for React Native Expo
const corsOptions = {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With'],
    credentials: false
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Workout Backend API is running',
        timestamp: new Date().toISOString()
    });
});

// API Info endpoint
app.get('/api', (req, res) => {
    res.json({
        name: 'Workout API',
        version: '1.0.0',
        description: 'Backend API for Workout Tracking Application',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            workouts: '/api/workouts',
            workoutLogs: '/api/workout-logs'
        },
        documentation: 'See API_DOCUMENTATION.md for detailed documentation'
    });
});

// Mount routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/workouts', require('./routes/workoutRoutes'));
app.use('/api/workout-logs', require('./routes/workoutLogRoutes'));

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5002;

app.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`Workout Backend Server`);
    console.log(`========================================`);
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`API Info: http://localhost:${PORT}/api`);
    console.log(`========================================\n`);
});

module.exports = app;
