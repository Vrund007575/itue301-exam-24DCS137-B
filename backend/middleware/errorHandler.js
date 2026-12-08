const notFoundHandler = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
};

const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: errors.join('; '), errors });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ success: false, message: `Duplicate value for ${field}: already exists.` });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid identifier format for ${err.path}.` });
  }
  return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal server error.' });
};

module.exports = { notFoundHandler, errorHandler };
