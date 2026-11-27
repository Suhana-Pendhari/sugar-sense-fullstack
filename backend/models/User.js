const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false,
  },
  diabetesType: {
    type: String,
    enum: ['type1', 'type2', 'gestational', 'pre-diabetic', 'caregiver', ''],
    default: '',
  },
  age: {
    type: Number,
    required: [function() { return this.isNew; }, 'Age is required (18 to 80)'],
    min: [18, 'This age group is not allowed in our website. Only ages 18 to 80 are allowed.'],
    max: [80, 'This age group is not allowed in our website. Only ages 18 to 80 are allowed.'],
    validate: {
      validator: (value) => value === undefined || value === null || Number.isInteger(value),
      message: 'Age must be a whole number between 18 and 80',
    },
  },
  dietaryPreferences: {
    dailyCarbLimit: {
      type: Number,
      default: 200,
    },
    dailySugarLimit: {
      type: Number,
      default: 25,
    },
    preferences: [String],
    allergies: [String],
  },
  healthGoals: {
    targetWeight: Number,
    targetHbA1c: Number,
    weeklyExercise: Number,
    dailyCalories: Number,
    updatedAt: Date,
  },
  profileImage: {
    type: String,
    default: 'default-avatar.png',
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: {
    type: Date,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Encrypt password using bcrypt
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
