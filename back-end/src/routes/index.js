const { Router } = require('express');
const router = Router();

/**
 * @api {get} /api/status Check API status
 * @apiName GetStatus
 * @apiGroup Status
 * @apiVersion 1.0.0
 * 
 * @apiSuccess {String} status API status message
 * @apiSuccess {String} version Current API version
 * @apiSuccess {String} timestamp Current server timestamp
 */
router.get('/status', (req, res) => {
  res.status(200).json({
    status: 'API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

/**
 * @api {get} /api/health Health check endpoint
 * @apiName GetHealth
 * @apiGroup Status
 * @apiVersion 1.0.0
 * 
 * @apiSuccess {String} status Health status
 * @apiSuccess {Number} uptime Process uptime in seconds
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime()
  });
});

// Middleware para manejar rutas no encontradas
router.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    requestedUrl: req.originalUrl,
    method: req.method
  });
});

// Middleware para manejo centralizado de errores
router.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

module.exports = router;