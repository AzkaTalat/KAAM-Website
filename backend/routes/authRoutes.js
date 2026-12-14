
const express = require('express');
const router = express.Router();

const { signup, login } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public Authentication Routes
router.post('/signup', signup);
router.post('/login', login);

// Protected Route - Get Logged In User
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    message: 'User authenticated successfully',
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

module.exports = router;
