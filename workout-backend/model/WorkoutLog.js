const mongoose = require('mongoose');

const exerciseLogSchema = new mongoose.Schema({
    exerciseName: {
        type: String,
        required: true
    },
    setsCompleted: {
        type: Number,
        required: true,
        min: 0
    },
    repsCompleted: [{
        type: Number,
        min: 0
    }],
    weightUsed: [{
        type: Number, // in kg
        min: 0
    }],
    notes: {
        type: String
    }
});

const workoutLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    workout: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workout',
        required: true
    },
    completedAt: {
        type: Date,
        default: Date.now
    },
    duration: {
        type: Number, // actual duration in minutes
        required: true,
        min: 1
    },
    caloriesBurned: {
        type: Number,
        min: 0
    },
    exerciseLogs: [exerciseLogSchema],
    difficulty: {
        type: String,
        enum: ['Too Easy', 'Just Right', 'Too Hard']
    },
    mood: {
        type: String,
        enum: ['Energized', 'Good', 'Tired', 'Exhausted']
    },
    notes: {
        type: String,
        maxlength: [500, 'Notes cannot exceed 500 characters']
    },
    rating: {
        type: Number,
        min: 1,
        max: 5
    },
    isCompleted: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt field
workoutLogSchema.pre('save', function() {
    this.updatedAt = Date.now();
});

module.exports = mongoose.model('WorkoutLog', workoutLogSchema);
