const { verifyToken } = require('../services/jwt');
const { HTTP_UNAUTHORIZED, HTTP_FORBIDDEN } = require('../config/constants');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(HTTP_UNAUTHORIZED).json({
      success: false,
      message: 'Missing or invalid authorization header',
    });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(HTTP_UNAUTHORIZED).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }

  req.user = decoded;
  next();
};

const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(HTTP_UNAUTHORIZED).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(HTTP_FORBIDDEN).json({
        success: false,
        message: 'Insufficient permissions',
      });
    }

    next();
  };
};

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  const statusCode = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { error: err }),
  });
};

module.exports = {
  authenticate,
  authorize,
  errorHandler,
};
