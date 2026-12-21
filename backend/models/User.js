
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      default: null,
      minlength: 6
    },

    googleId: {
      type: String,
      default: null,
      sparse: true
    },

    modes: {
      type: [String],
      enum: ['client', 'worker'],
      default: ['client', 'worker']
    },

    activeMode: {
      type: String,
      enum: ['client', 'worker'],
      default: 'client'
    },

    phone: {
      type: String,
      default: ''
    },

    location: {
      type: String,
      default: ''
    },

    bio: {
      type: String,
      default: '',
      trim: true
    },

    skills: {
      type: [String],
      default: []
    },

    experience: {
      type: String,
      default: ''
    },

    status: {
      type: String,
      default: 'Active'
    },

    isAdmin: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Password Hashing
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Compare Password
userSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.password) return false;

  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
