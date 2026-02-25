const express = require('express');
const router = express.Router();
const { 
    getProfile, 
    updateProfile, 
    updatePassword, 
    saveWorkout, 
    unsaveWorkout, 
    getSavedWorkouts,
    deleteAccount,
    getUserStats
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Profile routes
router.route('/profile')
    .get(getProfile)
    .put(updateProfile)
    .delete(deleteAccount);

// Password update
router.put('/password', updatePassword);

// Saved workouts
router.route('/saved-workouts')
    .get(getSavedWorkouts);

router.route('/saved-workouts/:workoutId')
    .post(saveWorkout)
    .delete(unsaveWorkout);

// User stats
router.get('/stats', getUserStats);

module.exports = router;
