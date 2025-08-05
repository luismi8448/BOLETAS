require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
const history = require('connect-history-api-fallback');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Configuración inicial
const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const port = process.env.PORT || 4001;

// Configuración del servidor HTTP y WebSocket
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: isProduction ? process.env.ALLOWED_ORIGINS.split(',') : '*',
    methods: ['GET', 'POST'],
    credentials: true
  },
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000, // 2 minutos
    skipMiddlewares: true
  }
});

// Middlewares de seguridad
app.use(helmet());
app.use(cors({
  origin: isProduction ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting para API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite por IP
  standardHeaders: true,
  legacyHeaders: false
});

// Middlewares básicos
app.use(morgan(isProduction ? 'combined' : 'dev'));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Configuración de rutas
app.use('/api', apiLimiter, require('./routes/intranet.routes'));
app.use('/api', require('./routes')); // Para el index.js que optimizamos antes

// Middleware para SPA (Single Page Application)
app.use(history({
  rewrites: [
    {
      from: /^\/api\/.*$/,
      to: function(context) {
        return context.parsedUrl.pathname;
      }
    }
  ]
}));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: isProduction ? '1y' : '0',
  etag: true,
  lastModified: true
});

// Configuración de WebSocket
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('message', (data) => {
    // Validación básica del mensaje
    if (typeof data === 'object' && data !== null) {
      io.emit('message:received', {
        ...data,
        timestamp: new Date().toISOString(),
        sender: socket.id
      });
    }
  });

  socket.on('disconnect', (reason) => {
    console.log(`User disconnected: ${socket.id} (Reason: ${reason})`);
  });

  socket.on('error', (err) => {
    console.error(`Socket error (${socket.id}):`, err);
  });
});

// Manejo de errores centralizado
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    status: 'error',
    message: isProduction ? 'Something went wrong!' : err.message
  });
});

// Iniciar servidor
server.listen(port, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`🔌 WebSocket server listening on port ${port}`);
  console.log(`🌐 HTTP server available at http://localhost:${port}`);
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server terminated.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server terminated.');
    process.exit(0);
  });
});