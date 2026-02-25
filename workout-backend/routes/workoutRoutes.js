const express = require('express');
const router = express.Router();
const {
    getWorkouts,
    getWorkoutById,
    getWorkoutsByCategory,
    getWorkoutsByMuscle,
    searchWorkouts,
    getCategories,
    getMuscleGroups,
    getEquipment,
    createWorkout,
    updateWorkout,
    deleteWorkout
} = require('../controllers/workoutController');
const { protect } = require('../middleware/auth');
const { strictLimiter } = require('../middleware/rateLimiter');

// Public routes
router.get('/', getWorkouts);
router.get('/search', searchWorkouts);
router.get('/categories', getCategories);
router.get('/muscle-groups', getMuscleGroups);
router.get('/equipment', getEquipment);
router.get('/category/:category', getWorkoutsByCategory);
router.get('/muscle/:muscleGroup', getWorkoutsByMuscle);
router.get('/:id', getWorkoutById);

// Protected routes
router.post('/', protect, strictLimiter, createWorkout);
router.put('/:id', protect, updateWorkout);
router.delete('/:id', protect, deleteWorkout);

module.exports = router;
