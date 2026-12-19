
const mongoose = require('mongoose');
const Offer = require('../models/Offer');
const Task = require('../models/Task');

// Worker submits a new offer
const createOffer = async (req, res) => {
  try {
    if (req.user.activeMode !== 'worker') {
      return res.status(403).json({
        message: 'Please switch to Worker mode to send an offer.'
      });
    }

    const { taskId, amount, message } = req.body;

    if (!taskId || !amount || !message) {
      return res.status(400).json({
        message: 'Please fill all required fields.'
      });
    }

    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        message: 'Invalid task ID.'
      });
    }

    if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      return res.status(400).json({
        message: 'Please enter a valid offer amount.'
      });
    }

    if (message.trim().length < 10) {
      return res.status(400).json({
        message: 'Message must be at least 10 characters.'
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    if (task.owner.toString() === req.user._id.toString()) {
      return res.status(403).json({
        message: 'You cannot send an offer on your own task.'
      });
    }

    if (task.status !== 'Open') {
      return res.status(400).json({
        message: 'This task is no longer open.'
      });
    }

    const existingOffer = await Offer.findOne({
      task: taskId,
      worker: req.user._id,
      status: { $in: ['Pending', 'Accepted'] }
    });

    if (existingOffer) {
      return res.status(400).json({
        message: 'You have already submitted an active offer for this task.'
      });
    }

    const offer = await Offer.create({
      task: taskId,
      worker: req.user._id,
      amount: Number(amount),
      message: message.trim()
    });

    res.status(201).json({
      message: 'Offer submitted successfully!',
      offer
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get offers submitted by logged-in worker
const getMyOffers = async (req, res) => {
  try {
    const offers = await Offer.find({
      worker: req.user._id
    })
      .populate({
        path: 'task',
        populate: {
          path: 'owner',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: offers.length,
      offers
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get offers received on client's own tasks
const getReceivedOffers = async (req, res) => {
  try {
    const myTasks = await Task.find({
      owner: req.user._id
    }).select('_id');

    const taskIds = myTasks.map(task => task._id);

    const offers = await Offer.find({
      task: { $in: taskIds }
    })
      .populate('task', 'title budget status')
      .populate('worker', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: offers.length,
      offers
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Client accepts or rejects an offer
const updateOfferStatus = async (req, res) => {
  try {
    if (req.user.activeMode !== 'client') {
      return res.status(403).json({
        message: 'Please switch to Client mode.'
      });
    }

    const { status } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid offer ID.'
      });
    }

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be Accepted or Rejected.'
      });
    }

    const offer = await Offer.findById(id);

    if (!offer) {
      return res.status(404).json({
        message: 'Offer not found.'
      });
    }

    const task = await Task.findById(offer.task);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    if (task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only manage offers on your own tasks.'
      });
    }

    if (offer.status !== 'Pending') {
      return res.status(400).json({
        message: 'This offer has already been processed.'
      });
    }

    if (task.status !== 'Open') {
      return res.status(400).json({
        message: 'This task is no longer open.'
      });
    }

    if (status === 'Accepted') {
      // Only one offer can be accepted for a task
      const updatedTask = await Task.findOneAndUpdate(
        {
          _id: task._id,
          owner: req.user._id,
          status: 'Open'
        },
        {
          $set: {
            status: 'In Progress',
            assignedWorker: offer.worker,
            acceptedOffer: offer._id,
            agreedAmount: offer.amount
          }
        },
        { new: true }
      );

      if (!updatedTask) {
        return res.status(400).json({
          message: 'This task has already been assigned or updated.'
        });
      }

      offer.status = 'Accepted';
      await offer.save();

      await Offer.updateMany(
        {
          task: task._id,
          _id: { $ne: offer._id },
          status: 'Pending'
        },
        {
          $set: { status: 'Rejected' }
        }
      );

    } else {
      offer.status = 'Rejected';
      await offer.save();
    }

    res.status(200).json({
      message: `Offer ${status.toLowerCase()} successfully!`,
      offer
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  createOffer,
  getMyOffers,
  getReceivedOffers,
  updateOfferStatus
};
