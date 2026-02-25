const express = require('express');
const router = express.Router();
const {
    logWorkout,
    getWorkoutHistory,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog,
    getWorkoutStats
} = require('../controllers/workoutLogController');
const { protect } = require('../middleware/auth');
const { strictLimiter } = require('../middleware/rateLimiter');

// All routes are protected
router.use(protect);

// Workout log routes
router.route('/')
    .get(getWorkoutHistory)
    .post(strictLimiter, logWorkout);

// Stats route (must be before /:id)
router.get('/stats', getWorkoutStats);

router.route('/:id')
    .get(getWorkoutLogById)
    .put(updateWorkoutLog)
    .delete(deleteWorkoutLog);

module.exports = router;
