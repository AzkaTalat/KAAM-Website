
const express = require('express');
const router = express.Router();

const {
  createTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require('../controllers/taskController');

const { protect } = require('../middleware/authMiddleware');

// All routes require login
router.use(protect);

// Task routes
router.post('/', createTask);

router.get('/', getAllTasks);

router.get('/my-tasks', getMyTasks);

router.get('/:id', getTaskById);

router.put('/:id', updateTask);

router.delete('/:id', deleteTask);

module.exports = router;
