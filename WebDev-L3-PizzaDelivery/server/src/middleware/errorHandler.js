export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) {
    return res.status(409).json({ message: 'That value is already in use' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
    if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body' });
  }
    if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id or value' });
  }
  res.status(500).json({ message: 'Something went wrong on the server' });
};