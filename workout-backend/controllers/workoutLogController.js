const WorkoutLog = require('../model/WorkoutLog');
const Workout = require('../model/Workout');
const User = require('../model/User');

// @desc    Log a completed workout
// @route   POST /api/workout-logs
// @access  Private
const logWorkout = async (req, res) => {
    try {
        const { workoutId, duration, caloriesBurned, exerciseLogs, difficulty, mood, notes, rating } = req.body;

        // Check if workout exists
        const workout = await Workout.findById(workoutId);
        if (!workout) {
            return res.status(404).json({
                success: false,
                message: 'Workout not found'
            });
        }

        const workoutLog = await WorkoutLog.create({
            user: req.user.id,
            workout: workoutId,
            duration,
            caloriesBurned: caloriesBurned || workout.caloriesBurned,
            exerciseLogs,
            difficulty,
            mood,
            notes,
            rating
        });

        // Add to user's completed workouts
        await User.findByIdAndUpdate(req.user.id, {
            $push: { completedWorkouts: workoutLog._id }
        });

        // Populate workout info
        await workoutLog.populate('workout', 'name image duration category');

        res.status(201).json({
            success: true,
            message: 'Workout logged successfully',
            data: workoutLog
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get user's workout history
// @route   GET /api/workout-logs
// @access  Private
const getWorkoutHistory = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        let query = { user: req.user.id };

        // Filter by date range
        if (req.query.startDate) {
            query.completedAt = { ...query.completedAt, $gte: new Date(req.query.startDate) };
        }
        if (req.query.endDate) {
            query.completedAt = { ...query.completedAt, $lte: new Date(req.query.endDate) };
        }

        // Filter by workout
        if (req.query.workoutId) {
            query.workout = req.query.workoutId;
        }

        const logs = await WorkoutLog.find(query)
            .populate('workout', 'name image duration category difficulty')
            .sort({ completedAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await WorkoutLog.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                logs,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                    hasNextPage: page * limit < total,
                    hasPrevPage: page > 1
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get single workout log by ID
// @route   GET /api/workout-logs/:id
// @access  Private
const getWorkoutLogById = async (req, res) => {
    try {
        const log = await WorkoutLog.findById(req.params.id)
            .populate('workout', 'name image duration category difficulty exercises');

        if (!log) {
            return res.status(404).json({
                success: false,
                message: 'Workout log not found'
            });
        }

        // Check ownership
        if (log.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this log'
            });
        }

        res.status(200).json({
            success: true,
            data: log
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update workout log
// @route   PUT /api/workout-logs/:id
// @access  Private
const updateWorkoutLog = async (req, res) => {
    try {
        let log = await WorkoutLog.findById(req.params.id);

        if (!log) {
            return res.status(404).json({
                success: false,
                message: 'Workout log not found'
            });
        }

        // Check ownership
        if (log.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this log'
            });
        }

        const allowedUpdates = ['duration', 'caloriesBurned', 'exerciseLogs', 'difficulty', 'mood', 'notes', 'rating'];
        const updates = {};

        for (const field of allowedUpdates) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        log = await WorkoutLog.findByIdAndUpdate(
            req.params.id,
            { ...updates, updatedAt: Date.now() },
            { new: true, runValidators: true }
        ).populate('workout', 'name image duration category');

        res.status(200).json({
            success: true,
            message: 'Workout log updated successfully',
            data: log
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete workout log
// @route   DELETE /api/workout-logs/:id
// @access  Private
const deleteWorkoutLog = async (req, res) => {
    try {
        const log = await WorkoutLog.findById(req.params.id);

        if (!log) {
            return res.status(404).json({
                success: false,
                message: 'Workout log not found'
            });
        }

        // Check ownership
        if (log.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this log'
            });
        }

        // Remove from user's completed workouts
        await User.findByIdAndUpdate(req.user.id, {
            $pull: { completedWorkouts: log._id }
        });

        await WorkoutLog.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Workout log deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get workout statistics
// @route   GET /api/workout-logs/stats
// @access  Private
const getWorkoutStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // Get all logs for the user
        const logs = await WorkoutLog.find({ user: userId });

        // Calculate stats
        const totalWorkouts = logs.length;
        const totalMinutes = logs.reduce((acc, log) => acc + (log.duration || 0), 0);
        const totalCalories = logs.reduce((acc, log) => acc + (log.caloriesBurned || 0), 0);
        const averageRating = logs.length > 0 
            ? logs.reduce((acc, log) => acc + (log.rating || 0), 0) / logs.filter(l => l.rating).length 
            : 0;

        // Get this week's stats
        const startOfWeek = new Date();
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        const thisWeekLogs = logs.filter(log => new Date(log.completedAt) >= startOfWeek);
        const thisWeekWorkouts = thisWeekLogs.length;
        const thisWeekMinutes = thisWeekLogs.reduce((acc, log) => acc + (log.duration || 0), 0);
        const thisWeekCalories = thisWeekLogs.reduce((acc, log) => acc + (log.caloriesBurned || 0), 0);

        // Get this month's stats
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const thisMonthLogs = logs.filter(log => new Date(log.completedAt) >= startOfMonth);
        const thisMonthWorkouts = thisMonthLogs.length;
        const thisMonthMinutes = thisMonthLogs.reduce((acc, log) => acc + (log.duration || 0), 0);
        const thisMonthCalories = thisMonthLogs.reduce((acc, log) => acc + (log.caloriesBurned || 0), 0);

        // Get streak
        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const sortedLogs = logs.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
        let currentDate = new Date(today);

        for (const log of sortedLogs) {
            const logDate = new Date(log.completedAt);
            logDate.setHours(0, 0, 0, 0);
            
            if (logDate.getTime() === currentDate.getTime()) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (logDate.getTime() < currentDate.getTime()) {
                break;
            }
        }

        res.status(200).json({
            success: true,
            data: {
                allTime: {
                    totalWorkouts,
                    totalMinutes,
                    totalCalories,
                    averageRating: averageRating ? averageRating.toFixed(1) : null
                },
                thisWeek: {
                    workouts: thisWeekWorkouts,
                    minutes: thisWeekMinutes,
                    calories: thisWeekCalories
                },
                thisMonth: {
                    workouts: thisMonthWorkouts,
                    minutes: thisMonthMinutes,
                    calories: thisMonthCalories
                },
                streak
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

module.exports = {
    logWorkout,
    getWorkoutHistory,
    getWorkoutLogById,
    updateWorkoutLog,
    deleteWorkoutLog,
    getWorkoutStats
};
