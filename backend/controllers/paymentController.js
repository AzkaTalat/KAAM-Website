
const mongoose = require('mongoose');

const Payment = require('../models/Payment');
const Task = require('../models/Task');
const User = require('../models/User');

// Client submits payment
const createPayment = async (req, res) => {
  try {
    if (req.user.activeMode !== 'client') {
      return res.status(403).json({
        message: 'Please switch to Client mode to submit payment.'
      });
    }

    const {
      taskId,
      method,
      transactionId,
      paymentDate,
      receipt
    } = req.body;

    if (!taskId || !method || !transactionId?.trim() || !paymentDate) {
      return res.status(400).json({
        message: 'All required payment fields must be provided.'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        message: 'Invalid task ID.'
      });
    }

    const allowedMethods = [
      'JazzCash',
      'Easypaisa',
      'Bank Transfer',
      'Cash'
    ];

    if (!allowedMethods.includes(method)) {
      return res.status(400).json({
        message: 'Invalid payment method.'
      });
    }

    const parsedDate = new Date(paymentDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: 'Invalid payment date.'
      });
    }

    if (parsedDate > new Date()) {
      return res.status(400).json({
        message: 'Payment date cannot be in the future.'
      });
    }

    // Validate receipt
    if (receipt) {
      const validImage =
        /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(receipt);

      if (!validImage || receipt.length > 700000) {
        return res.status(400).json({
          message: 'Receipt must be a valid image of maximum 500 KB.'
        });
      }
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    // Only task owner can submit payment
    if (task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only submit payment for your own task.'
      });
    }

    if (task.status !== 'Completed' || !task.assignedWorker) {
      return res.status(400).json({
        message: 'Payment is only allowed for completed tasks with an assigned worker.'
      });
    }

    // Prevent duplicate payment unless previous payment was rejected
    const existingPayment = await Payment.findOne({
      task: task._id,
      status: { $ne: 'Rejected' }
    });

    if (existingPayment) {
      return res.status(409).json({
        message: 'Payment has already been submitted for this task.'
      });
    }

    const amount = task.agreedAmount || task.budget;

    const payment = await Payment.create({
      task: task._id,
      client: req.user._id,
      worker: task.assignedWorker,
      amount,
      method,
      transactionId: transactionId.trim(),
      paymentDate: parsedDate,
      receipt: receipt || ''
    });

    const populatedPayment = await Payment.findById(payment._id)
      .populate('task', 'title')
      .populate('client', 'name email')
      .populate('worker', 'name email');

    return res.status(201).json({
      message: 'Payment submitted successfully.',
      payment: populatedPayment
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Payment submission failed.',
      error: error.message
    });
  }
};

// Get current user's payments
const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      $or: [
        { client: req.user._id },
        { worker: req.user._id }
      ]
    })
      .populate('task', 'title')
      .populate('client', 'name email')
      .populate('worker', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      payments
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to fetch payments.',
      error: error.message
    });
  }
};

// Worker confirms payment received
const confirmPayment = async (req, res) => {
  try {
    if (req.user.activeMode !== 'worker') {
      return res.status(403).json({
        message: 'Please switch to Worker mode.'
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        message: 'Payment not found.'
      });
    }

    if (payment.worker.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You are not authorized to confirm this payment.'
      });
    }

    if (payment.status !== 'Submitted') {
      return res.status(400).json({
        message: 'This payment cannot be confirmed.'
      });
    }

    payment.status = 'Worker Confirmed';
    payment.workerConfirmed = true;
    payment.workerConfirmedAt = new Date();

    await payment.save();

    return res.status(200).json({
      message: 'Payment receipt confirmed successfully.',
      payment
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Payment confirmation failed.',
      error: error.message
    });
  }
};

// Admin gets all payments
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('task', 'title')
      .populate('client', 'name email')
      .populate('worker', 'name email')
      .populate('admin', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      payments
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to fetch all payments.',
      error: error.message
    });
  }
};

// Admin verifies payment
const verifyPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        message: 'Payment not found.'
      });
    }

    if (
      payment.status !== 'Worker Confirmed' ||
      !payment.workerConfirmed
    ) {
      return res.status(400).json({
        message: 'Worker must confirm the payment before admin verification.'
      });
    }

    payment.status = 'Verified & Paid';
    payment.adminVerified = true;
    payment.adminVerifiedAt = new Date();
    payment.admin = req.user._id;
    payment.adminNote = '';

    await payment.save();

    return res.status(200).json({
      message: 'Payment verified successfully.',
      payment
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Payment verification failed.',
      error: error.message
    });
  }
};

// Admin rejects payment
const rejectPayment = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason?.trim()) {
      return res.status(400).json({
        message: 'Rejection reason is required.'
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        message: 'Payment not found.'
      });
    }

    if (
      payment.status !== 'Worker Confirmed' ||
      !payment.workerConfirmed
    ) {
      return res.status(400).json({
        message: 'Only worker-confirmed payments can be rejected.'
      });
    }

    payment.status = 'Rejected';
    payment.workerConfirmed = true;
    payment.adminVerified = false;
    payment.admin = req.user._id;
    payment.adminNote = reason.trim();
    payment.rejectedAt = new Date();

    await payment.save();

    return res.status(200).json({
      message: 'Payment rejected successfully.',
      payment
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Payment rejection failed.',
      error: error.message
    });
  }
};

// Admin dashboard statistics
const getAdminPaymentStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalTasks,
      totalPayments,
      verifiedPayments,
      submittedPayments,
      workerConfirmedPayments
    ] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Payment.countDocuments(),
      Payment.countDocuments({ status: 'Verified & Paid' }),
      Payment.countDocuments({ status: 'Submitted' }),
      Payment.countDocuments({ status: 'Worker Confirmed' })
    ]);

    return res.status(200).json({
      totalUsers,
      totalTasks,
      totalPayments,
      verifiedPayments,
      pendingPayments: submittedPayments + workerConfirmedPayments
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to fetch admin statistics.',
      error: error.message
    });
  }
};

module.exports = {
  createPayment,
  getMyPayments,
  confirmPayment,
  getAllPayments,
  verifyPayment,
  rejectPayment,
  getAdminPaymentStats
};
