const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    sets: {
        type: Number,
        required: true,
        min: 1
    },
    reps: {
        type: Number,
        min: 1
    },
    duration: {
        type: Number, // in seconds
        min: 0
    },
    restBetweenSets: {
        type: Number, // in seconds
        default: 30
    },
    instructions: {
        type: String
    },
    targetMuscle: {
        type: String
    }
});

const workoutSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Workout name is required'],
        trim: true,
        maxlength: [100, 'Workout name cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ['Strength', 'Cardio', 'HIIT', 'Yoga', 'Pilates', 'CrossFit', 'Bodyweight', 'Stretching', 'Sports', 'Dance']
    },
    difficulty: {
        type: String,
        required: [true, 'Difficulty is required'],
        enum: ['Beginner', 'Intermediate', 'Advanced']
    },
    duration: {
        type: Number, // in minutes
        required: [true, 'Duration is required'],
        min: [1, 'Duration must be at least 1 minute']
    },
    caloriesBurned: {
        type: Number,
        min: 0
    },
    exercises: [exerciseSchema],
    muscleGroups: [{
        type: String,
        enum: ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms', 'Core', 'Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Full Body']
    }],
    equipment: [{
        type: String
    }],
    image: {
        type: String,
        required: [true, 'Image URL is required']
    },
    videoUrl: {
        type: String
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    reviewCount: {
        type: Number,
        default: 0
    },
    tags: [{
        type: String,
        lowercase: true
    }],
    isPublic: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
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
workoutSchema.pre('save', function() {
    this.updatedAt = Date.now();
});

// Create text index for search
workoutSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Workout', workoutSchema);
