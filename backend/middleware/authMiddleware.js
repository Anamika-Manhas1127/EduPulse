const jwt = require('jsonwebtoken');
const { findUserById, sanitizeUser } = require('../utils/dataService');

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'edupulse_dev_jwt_secret_please_set_in_env';

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized access. Please log in to continue.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await findUserById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists. Please log in again.',
      });
    }

    req.user = sanitizeUser(user);
    return next();
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Your session has expired. Please log in again.'
        : 'Invalid authentication token. Please log in again.';
    return res.status(401).json({
      success: false,
      message,
    });
  }
};

module.exports = {
  protect,
  getJwtSecret,
};
