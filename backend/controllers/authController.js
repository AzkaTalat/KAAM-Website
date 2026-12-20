
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      activeMode: user.activeMode
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// User response
const getUserData = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  modes: user.modes,
  activeMode: user.activeMode,
  isAdmin: user.isAdmin
});

// Signup Controller
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      modes: ['client', 'worker'],
      activeMode: 'client',
      isAdmin: false
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: getUserData(user)
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Signup failed',
      error: error.message
    });
  }
};

// Login Controller
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Support existing accounts during migration
    if (!user.modes || user.modes.length === 0) {
      user.modes = ['client', 'worker'];
      user.activeMode = 'client';
      await user.save();
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: getUserData(user)
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Login failed',
      error: error.message
    });
  }
};

module.exports = { signup, login };
