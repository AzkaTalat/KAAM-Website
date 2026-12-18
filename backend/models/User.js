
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
      required: true,
      minlength: 6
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
    }
  },
  {
    timestamps: true
  }
);

// Password ko database mein save karne se pehle hash karega
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Login ke waqt password verify karega
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
