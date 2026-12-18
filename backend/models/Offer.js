
const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true
    },

    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 1
    },

    message: {
      type: String,
      required: true,
      minlength: 10,
      trim: true
    },

    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
);

// One active offer per worker for the same task
offerSchema.index(
  { task: 1, worker: 1 },
  { unique: true }
);

module.exports = mongoose.model('Offer', offerSchema);
