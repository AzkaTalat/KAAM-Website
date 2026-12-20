
const express = require('express');
const router = express.Router();

const {
  signup,
  login
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');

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
      modes: req.user.modes,
      activeMode: req.user.activeMode,
      isAdmin: req.user.isAdmin === true
    }
  });
});

// Switch between Client and Worker modes
router.put('/switch-mode', protect, async (req, res) => {
  try {
    const { activeMode } = req.body;

    if (!['client', 'worker'].includes(activeMode)) {
      return res.status(400).json({
        message: 'Invalid mode selected'
      });
    }

    if (!req.user.modes.includes(activeMode)) {
      return res.status(403).json({
        message: 'This mode is not available for your account'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    user.activeMode = activeMode;
    await user.save();

    return res.status(200).json({
      message: `Switched to ${activeMode} mode successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        modes: user.modes,
        activeMode: user.activeMode,
        isAdmin: user.isAdmin === true
      }
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Mode switching failed',
      error: error.message
    });
  }
});

module.exports = router;
