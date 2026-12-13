const createError = require("http-errors");

// Express 4 does not catch rejected promises from async handlers on its own.
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const notFound = (req, res, next) => {
  next(createError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    message: status >= 500 && !err.expose ? "Internal server error" : err.message,
  });
};

module.exports = { asyncHandler, notFound, errorHandler };
