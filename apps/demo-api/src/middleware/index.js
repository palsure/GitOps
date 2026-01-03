const logger = require('../utils/logger');
const { httpRequestsTotal, httpRequestDuration } = require('../routes/metrics');

/**
 * Request logging middleware
 */
const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  // Log on response finish
  res.on('finish', () => {
    const duration = (Date.now() - startTime) / 1000;
    const path = req.route?.path || req.path;
    
    // Update Prometheus metrics
    httpRequestsTotal.inc({
      method: req.method,
      path: path,
      status: res.statusCode
    });
    
    httpRequestDuration.observe({
      method: req.method,
      path: path,
      status: res.statusCode
    }, duration);
    
    // Log request
    logger.info({
      type: 'request',
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration.toFixed(3)}s`,
      userAgent: req.get('user-agent')
    });
  });
  
  next();
};

/**
 * Error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  logger.error({
    type: 'error',
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });
  
  res.status(err.status || 500).json({
    error: err.name || 'Internal Server Error',
    message: err.message || 'An unexpected error occurred'
  });
};

module.exports = {
  requestLogger,
  errorHandler
};

