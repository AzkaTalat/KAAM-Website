
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT Token
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        message: 'Access denied. Please login first.'
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        message: 'User not found. Please login again.'
      });
    }

    // Support existing accounts during migration
    if (!user.modes || user.modes.length === 0) {
      user.modes = ['client', 'worker'];
      user.activeMode = 'client';
      await user.save();
    }

    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token. Please login again.'
    });
  }
};

// Check Active Mode
const authorize = (...modes) => {
  return (req, res, next) => {
    if (
      !req.user ||
      !modes.includes(req.user.activeMode) ||
      !req.user.modes.includes(req.user.activeMode)
    ) {
      return res.status(403).json({
        message: 'You are not authorized to access this resource.'
      });
    }

    next();
  };
};

// Check Admin Access
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.isAdmin !== true) {
    return res.status(403).json({
      message: 'Access denied. Admin permission required.'
    });
  }

  next();
};

module.exports = { protect, authorize, adminOnly };
