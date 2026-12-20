
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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

    method: {
      type: String,
      enum: ['JazzCash', 'Easypaisa', 'Bank Transfer', 'Cash'],
      required: true
    },

    transactionId: {
      type: String,
      required: true,
      trim: true
    },

    paymentDate: {
      type: Date,
      required: true
    },

    receipt: {
      type: String,
      default: ''
    },

    status: {
      type: String,
      enum: [
        'Submitted',
        'Worker Confirmed',
        'Verified & Paid',
        'Rejected'
      ],
      default: 'Submitted'
    },

    workerConfirmed: {
      type: Boolean,
      default: false
    },

    workerConfirmedAt: {
      type: Date,
      default: null
    },

    adminVerified: {
      type: Boolean,
      default: false
    },

    adminVerifiedAt: {
      type: Date,
      default: null
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    adminNote: {
      type: String,
      default: ''
    },

    rejectedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
