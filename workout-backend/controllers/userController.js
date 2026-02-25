const User = require('../model/User');
const Workout = require('../model/Workout');
const bcrypt = require('bcryptjs');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate('savedWorkouts', 'name image duration difficulty category rating')
            .select('-password');

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const allowedFields = ['firstName', 'lastName', 'username', 'image', 'bio', 'fitnessLevel', 'fitnessGoals', 'height', 'weight', 'dateOfBirth'];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        // Check if username is being updated and is unique
        if (updates.username) {
            const existingUser = await User.findOne({ 
                username: updates.username, 
                _id: { $ne: req.user.id } 
            });
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Username is already taken'
                });
            }
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { ...updates, updatedAt: Date.now() },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update password
// @route   PUT /api/users/password
// @access  Private
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide current password and new password'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters'
            });
        }

        const user = await User.findById(req.user.id).select('+password');

        // Check current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Save workout to favorites
// @route   POST /api/users/saved-workouts/:workoutId
// @access  Private
const saveWorkout = async (req, res) => {
    try {
        const { workoutId } = req.params;

        // Check if workout exists
        const workout = await Workout.findById(workoutId);
        if (!workout) {
            return res.status(404).json({
                success: false,
                message: 'Workout not found'
            });
        }

        const user = await User.findById(req.user.id);

        // Check if already saved
        if (user.savedWorkouts.includes(workoutId)) {
            return res.status(400).json({
                success: false,
                message: 'Workout already saved'
            });
        }

        user.savedWorkouts.push(workoutId);
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Workout saved successfully',
            data: { savedWorkouts: user.savedWorkouts }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Remove workout from saved
// @route   DELETE /api/users/saved-workouts/:workoutId
// @access  Private
const unsaveWorkout = async (req, res) => {
    try {
        const { workoutId } = req.params;
        const user = await User.findById(req.user.id);

        // Check if workout is saved
        if (!user.savedWorkouts.includes(workoutId)) {
            return res.status(400).json({
                success: false,
                message: 'Workout not in saved list'
            });
        }

        user.savedWorkouts = user.savedWorkouts.filter(
            id => id.toString() !== workoutId
        );
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Workout removed from saved',
            data: { savedWorkouts: user.savedWorkouts }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get saved workouts
// @route   GET /api/users/saved-workouts
// @access  Private
const getSavedWorkouts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const user = await User.findById(req.user.id)
            .populate({
                path: 'savedWorkouts',
                select: 'name image duration difficulty category rating muscleGroups',
                options: {
                    skip: (page - 1) * limit,
                    limit: limit
                }
            });

        const totalUser = await User.findById(req.user.id);
        const total = totalUser.savedWorkouts.length;

        res.status(200).json({
            success: true,
            data: {
                workouts: user.savedWorkouts,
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

// @desc    Delete user account
// @route   DELETE /api/users/profile
// @access  Private
const deleteAccount = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.user.id);

        res.status(200).json({
            success: true,
            message: 'Account deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
const getUserStats = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate('completedWorkouts');

        const totalWorkoutsCompleted = user.completedWorkouts.length;
        const totalMinutes = user.completedWorkouts.reduce((acc, log) => acc + (log.duration || 0), 0);
        const totalCalories = user.completedWorkouts.reduce((acc, log) => acc + (log.caloriesBurned || 0), 0);

        res.status(200).json({
            success: true,
            data: {
                totalWorkoutsCompleted,
                totalMinutes,
                totalCalories,
                savedWorkoutsCount: user.savedWorkouts.length,
                fitnessLevel: user.fitnessLevel,
                memberSince: user.createdAt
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
    getProfile,
    updateProfile,
    updatePassword,
    saveWorkout,
    unsaveWorkout,
    getSavedWorkouts,
    deleteAccount,
    getUserStats
};
