const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./model/User');
const Workout = require('./model/Workout');
const WorkoutLog = require('./model/WorkoutLog');

dotenv.config();

const workouts = [
    {
        name: 'Full Body HIIT Blast',
        description: 'A high-intensity interval training workout targeting all major muscle groups. Perfect for burning calories and improving cardiovascular fitness in a short time.',
        category: 'HIIT',
        difficulty: 'Intermediate',
        duration: 30,
        caloriesBurned: 350,
        exercises: [
            { name: 'Jumping Jacks', sets: 3, reps: 20, restBetweenSets: 30, instructions: 'Start with feet together, jump while spreading legs and raising arms overhead', targetMuscle: 'Full Body' },
            { name: 'Burpees', sets: 3, reps: 10, restBetweenSets: 45, instructions: 'Drop to a squat, kick feet back to plank, do a push-up, jump back to squat, and jump up with arms overhead', targetMuscle: 'Full Body' },
            { name: 'Mountain Climbers', sets: 3, reps: 20, restBetweenSets: 30, instructions: 'Start in plank position, alternate driving knees toward chest rapidly', targetMuscle: 'Core' },
            { name: 'High Knees', sets: 3, duration: 45, restBetweenSets: 30, instructions: 'Run in place, driving knees up to hip height', targetMuscle: 'Quadriceps' },
            { name: 'Squat Jumps', sets: 3, reps: 15, restBetweenSets: 45, instructions: 'Perform a squat, then explosively jump up, landing softly back into squat position', targetMuscle: 'Quadriceps' }
        ],
        muscleGroups: ['Full Body', 'Core', 'Quadriceps', 'Glutes'],
        equipment: ['None'],
        image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
        rating: 4.8,
        reviewCount: 245,
        tags: ['hiit', 'cardio', 'fat-burning', 'no-equipment', 'full-body']
    },
    {
        name: 'Upper Body Strength Builder',
        description: 'Build strong, defined upper body muscles with this comprehensive strength training routine. Targets chest, back, shoulders, and arms.',
        category: 'Strength',
        difficulty: 'Intermediate',
        duration: 45,
        caloriesBurned: 280,
        exercises: [
            { name: 'Bench Press', sets: 4, reps: 10, restBetweenSets: 90, instructions: 'Lie on bench, lower bar to chest, press up to full arm extension', targetMuscle: 'Chest' },
            { name: 'Bent Over Rows', sets: 4, reps: 10, restBetweenSets: 90, instructions: 'Hinge at hips, pull weights to lower chest, squeeze shoulder blades', targetMuscle: 'Back' },
            { name: 'Overhead Press', sets: 3, reps: 12, restBetweenSets: 60, instructions: 'Press weights from shoulder height to overhead, fully extend arms', targetMuscle: 'Shoulders' },
            { name: 'Bicep Curls', sets: 3, reps: 12, restBetweenSets: 45, instructions: 'Keep elbows at sides, curl weights up to shoulders', targetMuscle: 'Biceps' },
            { name: 'Tricep Dips', sets: 3, reps: 12, restBetweenSets: 45, instructions: 'Lower body by bending elbows, push back up to starting position', targetMuscle: 'Triceps' },
            { name: 'Lateral Raises', sets: 3, reps: 15, restBetweenSets: 45, instructions: 'Raise weights out to sides until parallel with ground', targetMuscle: 'Shoulders' }
        ],
        muscleGroups: ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps'],
        equipment: ['Dumbbells', 'Barbell', 'Bench'],
        image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c149a?w=800',
        rating: 4.7,
        reviewCount: 189,
        tags: ['strength', 'upper-body', 'muscle-building', 'gym']
    },
    {
        name: 'Core Crusher',
        description: 'Strengthen and define your core with this targeted ab workout. Includes exercises for upper abs, lower abs, and obliques.',
        category: 'Strength',
        difficulty: 'Beginner',
        duration: 20,
        caloriesBurned: 150,
        exercises: [
            { name: 'Crunches', sets: 3, reps: 20, restBetweenSets: 30, instructions: 'Lie on back, curl shoulders toward hips, squeeze abs at top', targetMuscle: 'Core' },
            { name: 'Leg Raises', sets: 3, reps: 15, restBetweenSets: 30, instructions: 'Lie on back, raise straight legs to 90 degrees, lower slowly', targetMuscle: 'Core' },
            { name: 'Russian Twists', sets: 3, reps: 20, restBetweenSets: 30, instructions: 'Sit with knees bent, lean back slightly, twist torso side to side', targetMuscle: 'Core' },
            { name: 'Plank', sets: 3, duration: 45, restBetweenSets: 30, instructions: 'Hold body in straight line from head to heels, engage core throughout', targetMuscle: 'Core' },
            { name: 'Bicycle Crunches', sets: 3, reps: 20, restBetweenSets: 30, instructions: 'Alternate bringing opposite elbow to knee while extending other leg', targetMuscle: 'Core' }
        ],
        muscleGroups: ['Core'],
        equipment: ['None', 'Exercise Mat'],
        image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800',
        rating: 4.6,
        reviewCount: 312,
        tags: ['core', 'abs', 'beginner', 'no-equipment', 'home-workout']
    },
    {
        name: 'Leg Day Destroyer',
        description: 'Build powerful legs and glutes with this intense lower body workout. Combines compound and isolation exercises for complete leg development.',
        category: 'Strength',
        difficulty: 'Advanced',
        duration: 50,
        caloriesBurned: 400,
        exercises: [
            { name: 'Barbell Squats', sets: 4, reps: 8, restBetweenSets: 120, instructions: 'Bar on upper back, squat down until thighs parallel to ground, drive up through heels', targetMuscle: 'Quadriceps' },
            { name: 'Romanian Deadlifts', sets: 4, reps: 10, restBetweenSets: 90, instructions: 'Hinge at hips, lower weight along legs, feel hamstring stretch, return to standing', targetMuscle: 'Hamstrings' },
            { name: 'Walking Lunges', sets: 3, reps: 12, restBetweenSets: 60, instructions: 'Step forward into lunge, alternate legs as you walk forward', targetMuscle: 'Quadriceps' },
            { name: 'Leg Press', sets: 3, reps: 12, restBetweenSets: 90, instructions: 'Push platform away by extending legs, control the descent', targetMuscle: 'Quadriceps' },
            { name: 'Leg Curls', sets: 3, reps: 15, restBetweenSets: 45, instructions: 'Curl weight toward glutes, squeeze hamstrings at top', targetMuscle: 'Hamstrings' },
            { name: 'Calf Raises', sets: 4, reps: 20, restBetweenSets: 30, instructions: 'Rise up on toes, squeeze calves at top, lower slowly', targetMuscle: 'Calves' }
        ],
        muscleGroups: ['Quadriceps', 'Hamstrings', 'Glutes', 'Calves'],
        equipment: ['Barbell', 'Dumbbells', 'Leg Press Machine', 'Leg Curl Machine'],
        image: 'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?w=800',
        rating: 4.9,
        reviewCount: 178,
        tags: ['legs', 'strength', 'advanced', 'gym', 'lower-body']
    },
    {
        name: 'Morning Yoga Flow',
        description: 'Start your day with this energizing yoga sequence. Improves flexibility, balance, and mental clarity while gently awakening the body.',
        category: 'Yoga',
        difficulty: 'Beginner',
        duration: 25,
        caloriesBurned: 100,
        exercises: [
            { name: 'Sun Salutation A', sets: 3, reps: 1, restBetweenSets: 0, instructions: 'Flow through mountain pose, forward fold, half lift, plank, chaturanga, upward dog, downward dog', targetMuscle: 'Full Body' },
            { name: 'Warrior I', sets: 2, duration: 30, restBetweenSets: 0, instructions: 'Front knee bent, back leg straight, arms overhead, hips squared forward', targetMuscle: 'Quadriceps' },
            { name: 'Warrior II', sets: 2, duration: 30, restBetweenSets: 0, instructions: 'Front knee bent, arms extended parallel to ground, gaze over front hand', targetMuscle: 'Quadriceps' },
            { name: 'Triangle Pose', sets: 2, duration: 30, restBetweenSets: 0, instructions: 'Straighten front leg, reach forward then down, top arm extends to ceiling', targetMuscle: 'Hamstrings' },
            { name: 'Tree Pose', sets: 2, duration: 45, restBetweenSets: 0, instructions: 'Stand on one leg, place other foot on inner thigh or calf, hands at heart or overhead', targetMuscle: 'Core' },
            { name: 'Child\'s Pose', sets: 1, duration: 60, restBetweenSets: 0, instructions: 'Kneel, sit back on heels, fold forward with arms extended or by sides', targetMuscle: 'Back' }
        ],
        muscleGroups: ['Full Body', 'Core', 'Hamstrings', 'Back'],
        equipment: ['Yoga Mat'],
        image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
        rating: 4.8,
        reviewCount: 423,
        tags: ['yoga', 'flexibility', 'morning', 'beginner', 'relaxation', 'mindfulness']
    },
    {
        name: 'Cardio Kickboxing',
        description: 'Punch and kick your way to fitness with this high-energy cardio kickboxing workout. Great for stress relief and calorie burning.',
        category: 'Cardio',
        difficulty: 'Intermediate',
        duration: 35,
        caloriesBurned: 450,
        exercises: [
            { name: 'Jab-Cross Combo', sets: 4, duration: 60, restBetweenSets: 30, instructions: 'Throw alternating jabs and crosses, rotate hips with each punch', targetMuscle: 'Shoulders' },
            { name: 'Front Kicks', sets: 3, reps: 20, restBetweenSets: 30, instructions: 'Chamber knee, extend leg forward, retract with control', targetMuscle: 'Quadriceps' },
            { name: 'Hook Punches', sets: 3, reps: 20, restBetweenSets: 30, instructions: 'Pivot on back foot, swing arm in horizontal arc at head height', targetMuscle: 'Core' },
            { name: 'Roundhouse Kicks', sets: 3, reps: 15, restBetweenSets: 30, instructions: 'Pivot on standing leg, swing kicking leg in arc, strike with shin or foot', targetMuscle: 'Glutes' },
            { name: 'Uppercuts', sets: 3, reps: 20, restBetweenSets: 30, instructions: 'Drop slightly, drive fist upward as if hitting chin, engage legs', targetMuscle: 'Biceps' },
            { name: 'Combo Sequence', sets: 3, duration: 90, restBetweenSets: 45, instructions: 'Jab-cross-hook-uppercut-front kick, alternate sides', targetMuscle: 'Full Body' }
        ],
        muscleGroups: ['Full Body', 'Core', 'Shoulders', 'Glutes'],
        equipment: ['None'],
        image: 'https://images.unsplash.com/photo-1549576490-b0b4831ef60a?w=800',
        rating: 4.7,
        reviewCount: 267,
        tags: ['cardio', 'kickboxing', 'martial-arts', 'stress-relief', 'no-equipment']
    },
    {
        name: 'Push-Pull-Legs: Push Day',
        description: 'Classic push day workout focusing on chest, shoulders, and triceps. Perfect for a structured weekly training split.',
        category: 'Strength',
        difficulty: 'Intermediate',
        duration: 55,
        caloriesBurned: 320,
        exercises: [
            { name: 'Incline Dumbbell Press', sets: 4, reps: 10, restBetweenSets: 90, instructions: 'Set bench to 30-45 degrees, press dumbbells from chest to full extension', targetMuscle: 'Chest' },
            { name: 'Flat Bench Press', sets: 4, reps: 8, restBetweenSets: 120, instructions: 'Lower bar to mid-chest, press to lockout, keep shoulder blades retracted', targetMuscle: 'Chest' },
            { name: 'Seated Shoulder Press', sets: 3, reps: 10, restBetweenSets: 60, instructions: 'Press dumbbells from shoulder height to overhead, control the descent', targetMuscle: 'Shoulders' },
            { name: 'Cable Flyes', sets: 3, reps: 12, restBetweenSets: 45, instructions: 'Bring handles together in front of chest in hugging motion', targetMuscle: 'Chest' },
            { name: 'Lateral Raises', sets: 3, reps: 15, restBetweenSets: 45, instructions: 'Raise weights to sides until parallel with ground, slight bend in elbows', targetMuscle: 'Shoulders' },
            { name: 'Tricep Pushdowns', sets: 3, reps: 12, restBetweenSets: 45, instructions: 'Push cable attachment down until arms fully extended, keep elbows at sides', targetMuscle: 'Triceps' },
            { name: 'Overhead Tricep Extension', sets: 3, reps: 12, restBetweenSets: 45, instructions: 'Hold weight overhead, lower behind head, extend arms back up', targetMuscle: 'Triceps' }
        ],
        muscleGroups: ['Chest', 'Shoulders', 'Triceps'],
        equipment: ['Dumbbells', 'Barbell', 'Cable Machine', 'Bench'],
        image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
        rating: 4.6,
        reviewCount: 198,
        tags: ['push', 'ppl', 'strength', 'chest', 'shoulders', 'triceps']
    },
    {
        name: 'Stretching & Mobility',
        description: 'Improve flexibility and joint mobility with this comprehensive stretching routine. Essential for recovery and injury prevention.',
        category: 'Stretching',
        difficulty: 'Beginner',
        duration: 20,
        caloriesBurned: 50,
        exercises: [
            { name: 'Neck Rolls', sets: 2, reps: 10, restBetweenSets: 0, instructions: 'Slowly roll head in circular motion, reverse direction', targetMuscle: 'Back' },
            { name: 'Shoulder Circles', sets: 2, reps: 15, restBetweenSets: 0, instructions: 'Circle shoulders forward then backward in large motions', targetMuscle: 'Shoulders' },
            { name: 'Standing Quad Stretch', sets: 2, duration: 30, restBetweenSets: 0, instructions: 'Stand on one leg, pull other foot to glutes, hold', targetMuscle: 'Quadriceps' },
            { name: 'Seated Hamstring Stretch', sets: 2, duration: 30, restBetweenSets: 0, instructions: 'Sit with legs extended, reach for toes, hold stretch', targetMuscle: 'Hamstrings' },
            { name: 'Hip Flexor Stretch', sets: 2, duration: 30, restBetweenSets: 0, instructions: 'Kneel on one knee, push hips forward, feel stretch in hip flexor', targetMuscle: 'Quadriceps' },
            { name: 'Cat-Cow Stretch', sets: 2, reps: 10, restBetweenSets: 0, instructions: 'On all fours, alternate between arching and rounding spine', targetMuscle: 'Back' },
            { name: 'Figure Four Stretch', sets: 2, duration: 30, restBetweenSets: 0, instructions: 'Lie on back, cross ankle over knee, pull legs toward chest', targetMuscle: 'Glutes' }
        ],
        muscleGroups: ['Full Body', 'Back', 'Hamstrings', 'Quadriceps', 'Glutes'],
        equipment: ['Exercise Mat'],
        image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800',
        rating: 4.5,
        reviewCount: 356,
        tags: ['stretching', 'flexibility', 'mobility', 'recovery', 'beginner']
    },
    {
        name: 'Tabata Training',
        description: 'Ultra-intense 4-minute intervals with 20 seconds work, 10 seconds rest. Multiple rounds for maximum fat burning.',
        category: 'HIIT',
        difficulty: 'Advanced',
        duration: 25,
        caloriesBurned: 380,
        exercises: [
            { name: 'Burpees', sets: 8, duration: 20, restBetweenSets: 10, instructions: 'Full burpee with push-up and jump, maximum intensity', targetMuscle: 'Full Body' },
            { name: 'Jump Squats', sets: 8, duration: 20, restBetweenSets: 10, instructions: 'Explosive squat jumps, land softly, immediately repeat', targetMuscle: 'Quadriceps' },
            { name: 'Mountain Climbers', sets: 8, duration: 20, restBetweenSets: 10, instructions: 'Sprint in place in plank position, drive knees rapidly', targetMuscle: 'Core' },
            { name: 'Box Jumps', sets: 8, duration: 20, restBetweenSets: 10, instructions: 'Jump onto elevated surface, step down, repeat immediately', targetMuscle: 'Glutes' }
        ],
        muscleGroups: ['Full Body', 'Core', 'Quadriceps', 'Glutes'],
        equipment: ['Plyo Box'],
        image: 'https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=800',
        rating: 4.9,
        reviewCount: 145,
        tags: ['tabata', 'hiit', 'intense', 'fat-burning', 'advanced']
    },
    {
        name: 'Bodyweight Home Workout',
        description: 'Complete full-body workout requiring no equipment. Perfect for home training or when traveling.',
        category: 'Bodyweight',
        difficulty: 'Beginner',
        duration: 30,
        caloriesBurned: 220,
        exercises: [
            { name: 'Push-Ups', sets: 3, reps: 15, restBetweenSets: 45, instructions: 'Keep body straight, lower chest to ground, push back up', targetMuscle: 'Chest' },
            { name: 'Bodyweight Squats', sets: 3, reps: 20, restBetweenSets: 45, instructions: 'Feet shoulder-width apart, squat down keeping chest up, stand back up', targetMuscle: 'Quadriceps' },
            { name: 'Lunges', sets: 3, reps: 12, restBetweenSets: 45, instructions: 'Step forward, lower back knee toward ground, push back to start', targetMuscle: 'Quadriceps' },
            { name: 'Plank', sets: 3, duration: 45, restBetweenSets: 30, instructions: 'Hold body in straight line, engage core, breathe steadily', targetMuscle: 'Core' },
            { name: 'Glute Bridges', sets: 3, reps: 15, restBetweenSets: 30, instructions: 'Lie on back, drive hips up squeezing glutes, lower with control', targetMuscle: 'Glutes' },
            { name: 'Diamond Push-Ups', sets: 2, reps: 10, restBetweenSets: 45, instructions: 'Hands together under chest forming diamond shape, push up', targetMuscle: 'Triceps' },
            { name: 'Superman Hold', sets: 3, duration: 30, restBetweenSets: 30, instructions: 'Lie face down, lift arms and legs off ground, hold', targetMuscle: 'Back' }
        ],
        muscleGroups: ['Full Body', 'Chest', 'Quadriceps', 'Core', 'Glutes', 'Triceps', 'Back'],
        equipment: ['None', 'Exercise Mat'],
        image: 'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=800',
        rating: 4.7,
        reviewCount: 489,
        tags: ['bodyweight', 'home-workout', 'no-equipment', 'beginner', 'full-body']
    }
];

const defaultUser = {
    firstName: 'Alex',
    lastName: 'Fitness',
    email: 'alex.fitness@example.com',
    password: 'password123',
    username: 'alexfit',
    bio: 'Fitness enthusiast and certified personal trainer. Here to help you reach your fitness goals!',
    fitnessLevel: 'Intermediate',
    fitnessGoals: ['Muscle Gain', 'Strength', 'General Fitness'],
    height: 178,
    weight: 75
};

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected for seeding...');

        // Clear existing data
        console.log('Clearing existing data...');
        await User.deleteMany({});
        await Workout.deleteMany({});
        await WorkoutLog.deleteMany({});

        // Create default user
        console.log('Creating default user...');
        const user = await User.create(defaultUser);
        console.log(`Default user created: ${user.email}`);

        // Create workouts with user reference
        console.log('Creating workouts...');
        const workoutsWithUser = workouts.map(workout => ({
            ...workout,
            createdBy: user._id
        }));
        await Workout.create(workoutsWithUser);
        console.log(`${workouts.length} workouts created`);

        console.log('\n========================================');
        console.log('Database seeded successfully!');
        console.log('========================================');
        console.log('\nDefault User Credentials:');
        console.log(`Email: ${defaultUser.email}`);
        console.log(`Password: ${defaultUser.password}`);
        console.log(`Username: ${defaultUser.username}`);
        console.log('========================================\n');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
