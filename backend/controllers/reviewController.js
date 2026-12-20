
const Review = require('../models/Review');
const Task = require('../models/Task');

// Submit a review
const createReview = async (req, res) => {
  try {
    const { taskId, rating, comment } = req.body;

    if (!taskId || !rating || !comment?.trim()) {
      return res.status(400).json({
        message: 'Task, rating and comment are required.'
      });
    }

    if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5.'
      });
    }

    if (comment.trim().length < 5 || comment.trim().length > 1000) {
      return res.status(400).json({
        message: 'Review must contain 5 to 1000 characters.'
      });
    }

    if (!require('mongoose').Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        message: 'Invalid task ID.'
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    if (String(task.owner) !== String(req.user._id)) {
      return res.status(403).json({
        message: 'You can only review your own task.'
      });
    }

    if (task.status !== 'Completed' || !task.assignedWorker) {
      return res.status(400).json({
        message: 'Only completed tasks with an assigned worker can be reviewed.'
      });
    }

    const review = await Review.create({
      task: task._id,
      client: req.user._id,
      worker: task.assignedWorker,
      rating: Number(rating),
      comment: comment.trim()
    });

    const populatedReview = await Review.findById(review._id)
      .populate('task', 'title')
      .populate('client', 'name')
      .populate('worker', 'name');

    return res.status(201).json({
      message: 'Review submitted successfully!',
      review: populatedReview
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You have already reviewed this task.'
      });
    }

    console.error('Create review error:', error);

    return res.status(500).json({
      message: 'Failed to submit review.'
    });
  }
};

// Get reviews received by logged-in worker
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      worker: req.user._id
    })
      .populate('task', 'title')
      .populate('client', 'name')
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating = totalReviews
      ? reviews.reduce((total, review) => total + review.rating, 0) / totalReviews
      : 0;

    return res.status(200).json({
      reviews,
      totalReviews,
      averageRating: Number(averageRating.toFixed(1))
    });
  } catch (error) {
    console.error('Get reviews error:', error);

    return res.status(500).json({
      message: 'Failed to load reviews.'
    });
  }
};

// Check whether logged-in client has reviewed a task
const getTaskReview = async (req, res) => {
  try {
    const review = await Review.findOne({
      task: req.params.taskId,
      client: req.user._id
    });

    return res.status(200).json({
      reviewed: Boolean(review),
      review
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to check review status.'
    });
  }
};

module.exports = {
  createReview,
  getMyReviews,
  getTaskReview
};
