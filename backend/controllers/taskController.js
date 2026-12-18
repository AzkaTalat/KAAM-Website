
const Task = require('../models/Task');

// Create New Task
const createTask = async (req, res) => {
  try {
    if (req.user.activeMode !== 'client') {
      return res.status(403).json({
        message: 'Please switch to Client mode to post a task.'
      });
    }

    const {
      title,
      category,
      description,
      requiredSkills,
      location,
      budget,
      deadline
    } = req.body;

    if (
      !title ||
      !category ||
      !description ||
      !requiredSkills ||
      !location ||
      !budget ||
      !deadline
    ) {
      return res.status(400).json({
        message: 'Please fill all required fields.'
      });
    }

    const task = await Task.create({
      title,
      category,
      description,
      requiredSkills,
      location,
      budget,
      deadline,
      owner: req.user._id
    });

    res.status(201).json({
      message: 'Task posted successfully!',
      task
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get All Open Tasks
const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      status: 'Open'
    })
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get Logged-in User's Tasks
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      owner: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get Single Task
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('owner', 'name email');

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    res.status(200).json({ task });

  } catch (error) {
    res.status(400).json({
      message: 'Invalid task ID.'
    });
  }
};

// Update Task
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    if (task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only update your own tasks.'
      });
    }

    if (task.status !== 'Open') {
      return res.status(400).json({
        message: 'Only open tasks can be updated.'
      });
    }

    const allowedFields = [
      'title',
      'category',
      'description',
      'requiredSkills',
      'location',
      'budget',
      'deadline'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();

    res.status(200).json({
      message: 'Task updated successfully!',
      task
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// Delete Task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    if (task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only delete your own tasks.'
      });
    }

    if (task.status !== 'Open') {
      return res.status(400).json({
        message: 'Only open tasks can be deleted.'
      });
    }

    await task.deleteOne();

    res.status(200).json({
      message: 'Task deleted successfully!'
    });

  } catch (error) {
    res.status(400).json({
      message: 'Invalid task ID.'
    });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask
};
