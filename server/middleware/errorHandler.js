const ApiError = require('../utils/errors/ApiError');

function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error(err);

  // Custom ApiError
  if (err && typeof err.status === 'number') {
    const payload = { message: err.message || 'Request failed' };
    if (err.details) payload.details = err.details;
    return res.status(err.status).json(payload);
  }

  // Zod / generic validation
  if (err && err.name === 'ZodError') {
    return res.status(400).json({ message: err.message, details: err.issues?.map((i) => i.message) });
  }

  if (err && err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }

  if (err && err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid token' });
  }

  if (err && err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Token expired' });
  }

  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'File too large. Maximum size is 5MB.' });
  }

  if (err && err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ message: 'Unexpected file field. Use "image" field.' });
  }

  const apiErr = new ApiError(500, 'Internal server error');
  return res.status(apiErr.status).json({ message: apiErr.message });
}

module.exports = errorHandler;


