const Workout = require('../model/Workout');

// @desc    Get all workouts
// @route   GET /api/workouts
// @access  Public
const getWorkouts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Build query
        let query = { isPublic: true };

        // Filter by category
        if (req.query.category) {
            query.category = req.query.category;
        }

        // Filter by difficulty
        if (req.query.difficulty) {
            query.difficulty = req.query.difficulty;
        }

        // Filter by muscle group
        if (req.query.muscleGroup) {
            query.muscleGroups = { $in: [req.query.muscleGroup] };
        }

        // Filter by duration range
        if (req.query.minDuration) {
            query.duration = { ...query.duration, $gte: parseInt(req.query.minDuration) };
        }
        if (req.query.maxDuration) {
            query.duration = { ...query.duration, $lte: parseInt(req.query.maxDuration) };
        }

        // Filter by equipment
        if (req.query.equipment) {
            query.equipment = { $in: req.query.equipment.split(',') };
        }

        // Filter by no equipment
        if (req.query.noEquipment === 'true') {
            query.$or = [
                { equipment: { $size: 0 } },
                { equipment: { $exists: false } },
                { equipment: { $in: ['None', 'Bodyweight'] } }
            ];
        }

        // Search
        if (req.query.search) {
            query.$text = { $search: req.query.search };
        }

        // Sort
        let sort = { createdAt: -1 };
        if (req.query.sortBy) {
            const sortOrder = req.query.sortBy.startsWith('-') ? -1 : 1;
            const sortField = req.query.sortBy.replace('-', '');
            sort = { [sortField]: sortOrder };
        }

        const workouts = await Workout.find(query)
            .populate('createdBy', 'firstName lastName username image')
            .sort(sort)
            .skip(skip)
            .limit(limit);

        const total = await Workout.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                workouts,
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

// @desc    Get single workout by ID
// @route   GET /api/workouts/:id
// @access  Public
const getWorkoutById = async (req, res) => {
    try {
        const workout = await Workout.findById(req.params.id)
            .populate('createdBy', 'firstName lastName username image');

        if (!workout) {
            return res.status(404).json({
                success: false,
                message: 'Workout not found'
            });
        }

        res.status(200).json({
            success: true,
            data: workout
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get workouts by category
// @route   GET /api/workouts/category/:category
// @access  Public
const getWorkoutsByCategory = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const workouts = await Workout.find({ 
            category: req.params.category,
            isPublic: true 
        })
            .populate('createdBy', 'firstName lastName username')
            .sort({ rating: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Workout.countDocuments({ 
            category: req.params.category,
            isPublic: true 
        });

        res.status(200).json({
            success: true,
            data: {
                workouts,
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

// @desc    Get workouts by muscle group
// @route   GET /api/workouts/muscle/:muscleGroup
// @access  Public
const getWorkoutsByMuscle = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const workouts = await Workout.find({ 
            muscleGroups: { $in: [req.params.muscleGroup] },
            isPublic: true 
        })
            .populate('createdBy', 'firstName lastName username')
            .sort({ rating: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Workout.countDocuments({ 
            muscleGroups: { $in: [req.params.muscleGroup] },
            isPublic: true 
        });

        res.status(200).json({
            success: true,
            data: {
                workouts,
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

// @desc    Search workouts
// @route   GET /api/workouts/search
// @access  Public
const searchWorkouts = async (req, res) => {
    try {
        const { q } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }

        const workouts = await Workout.find({
            $or: [
                { name: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { tags: { $regex: q, $options: 'i' } },
                { category: { $regex: q, $options: 'i' } }
            ],
            isPublic: true
        })
            .populate('createdBy', 'firstName lastName username')
            .sort({ rating: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Workout.countDocuments({
            $or: [
                { name: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { tags: { $regex: q, $options: 'i' } },
                { category: { $regex: q, $options: 'i' } }
            ],
            isPublic: true
        });

        res.status(200).json({
            success: true,
            data: {
                workouts,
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

// @desc    Get all categories
// @route   GET /api/workouts/categories
// @access  Public
const getCategories = async (req, res) => {
    try {
        const categories = await Workout.distinct('category', { isPublic: true });
        
        res.status(200).json({
            success: true,
            data: categories.sort()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get all muscle groups
// @route   GET /api/workouts/muscle-groups
// @access  Public
const getMuscleGroups = async (req, res) => {
    try {
        const muscleGroups = await Workout.distinct('muscleGroups', { isPublic: true });
        
        res.status(200).json({
            success: true,
            data: muscleGroups.sort()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get all equipment types
// @route   GET /api/workouts/equipment
// @access  Public
const getEquipment = async (req, res) => {
    try {
        const equipment = await Workout.distinct('equipment', { isPublic: true });
        
        res.status(200).json({
            success: true,
            data: equipment.sort()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Create a new workout
// @route   POST /api/workouts
// @access  Private
const createWorkout = async (req, res) => {
    try {
        const workoutData = {
            ...req.body,
            createdBy: req.user.id
        };

        const workout = await Workout.create(workoutData);

        res.status(201).json({
            success: true,
            message: 'Workout created successfully',
            data: workout
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update a workout
// @route   PUT /api/workouts/:id
// @access  Private (Owner only)
const updateWorkout = async (req, res) => {
    try {
        let workout = await Workout.findById(req.params.id);

        if (!workout) {
            return res.status(404).json({
                success: false,
                message: 'Workout not found'
            });
        }

        // Check ownership
        if (workout.createdBy && workout.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this workout'
            });
        }

        workout = await Workout.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedAt: Date.now() },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Workout updated successfully',
            data: workout
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete a workout
// @route   DELETE /api/workouts/:id
// @access  Private (Owner only)
const deleteWorkout = async (req, res) => {
    try {
        const workout = await Workout.findById(req.params.id);

        if (!workout) {
            return res.status(404).json({
                success: false,
                message: 'Workout not found'
            });
        }

        // Check ownership
        if (workout.createdBy && workout.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this workout'
            });
        }

        await Workout.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Workout deleted successfully'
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
};
