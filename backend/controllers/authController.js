const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  findUserByEmail,
  findUserById,
  createUser,
  updateUserById,
  sanitizeUser,
} = require('../utils/dataService');
const { EMAIL_REGEX } = require('../utils/constants');
const { getDatabaseStatus } = require('../config/db');
const { getJwtSecret } = require('../middleware/authMiddleware');

function generateToken(userId) {
  return jwt.sign({ id: String(userId) }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;
    const errors = {};

    if (!fullName || !fullName.trim() || fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters';
    }
    if (!email || !EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please provide a valid email address';
    }
    if (!password || password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({
      fullName,
      email,
      passwordHash,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user,
      dbStatus: getDatabaseStatus(),
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Authenticate user and return JWT
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !EMAIL_REGEX.test(email.trim()) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both a valid email address and password',
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password',
      });
    }

    const safeUser = sanitizeUser(user);
    const token = generateToken(safeUser._id);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: safeUser,
      dbStatus: getDatabaseStatus(),
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get current authenticated user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
    dbStatus: getDatabaseStatus(),
  });
};

// @desc    Update current user profile or password
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { fullName, department, currentPassword, newPassword } = req.body;
    const updates = {};

    if (fullName !== undefined) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters',
        });
      }
      updates.fullName = fullName.trim();
    }

    if (department !== undefined) {
      updates.department = department.trim() || 'Academic Administration';
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password is required to set a new password',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters',
        });
      }
      const fullUser = await findUserById(req.user._id);
      const isMatch = await bcrypt.compare(currentPassword, fullUser.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect',
        });
      }
      updates.password = await bcrypt.hash(newPassword, 10);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid profile fields provided to update',
      });
    }

    const updatedUser = await updateUserById(req.user._id, updates);

    return res.status(200).json({
      success: true,
      message: 'Profile settings updated successfully',
      user: updatedUser,
      dbStatus: getDatabaseStatus(),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
};
