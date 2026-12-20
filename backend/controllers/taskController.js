
const Task = require('../models/Task');
const Offer = require('../models/Offer');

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
    res.status(500).json({ message: error.message });
  }
};

// Get All Open Tasks (excluding own tasks)
const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      status: 'Open',
      owner: { $ne: req.user._id }
    })
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Logged-in User's Tasks
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      owner: req.user._id
    })
      .populate('assignedWorker', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Jobs Assigned to Logged-in Worker
const getMyJobs = async (req, res) => {
  try {
    if (req.user.activeMode !== 'worker') {
      return res.status(403).json({
        message: 'Please switch to Worker mode.'
      });
    }

    const jobs = await Task.find({
      assignedWorker: req.user._id,
      status: { $in: ['In Progress', 'Completed'] }
    })
      .populate('owner', 'name email')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      count: jobs.length,
      jobs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Task
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('assignedWorker', 'name email');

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

// Update Task Details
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
    res.status(400).json({ message: error.message });
  }
};

// Update Task Status
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid task status.'
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    // Worker marks their assigned job as completed
    if (status === 'Completed') {
      if (req.user.activeMode !== 'worker') {
        return res.status(403).json({
          message: 'Please switch to Worker mode.'
        });
      }

      if (
        !task.assignedWorker ||
        task.assignedWorker.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: 'You are not assigned to this job.'
        });
      }

      if (task.status !== 'In Progress') {
        return res.status(400).json({
          message: 'Only jobs in progress can be completed.'
        });
      }
    }

    // Client cancels their own task
    if (status === 'Cancelled') {
      if (req.user.activeMode !== 'client') {
        return res.status(403).json({
          message: 'Please switch to Client mode.'
        });
      }

      if (task.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: 'You can only cancel your own tasks.'
        });
      }

      if (!['Open', 'In Progress'].includes(task.status)) {
        return res.status(400).json({
          message: 'This task cannot be cancelled.'
        });
      }
    }

    task.status = status;
    await task.save();

    if (status === 'Cancelled') {
      await Offer.updateMany(
        { task: task._id, status: 'Pending' },
        { $set: { status: 'Rejected' } }
      );
    }

    res.status(200).json({
      message: `Task marked as ${status}.`,
      task
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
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

    await Offer.updateMany(
      { task: task._id, status: 'Pending' },
      { $set: { status: 'Rejected' } }
    );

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
  getMyJobs,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask
};
