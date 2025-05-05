/**
 * Logger utility untuk Schedules service
 * Farmanesia-EVO
 */

const winston = require('winston');
const { format, transports } = winston;
const path = require('path');

// Mendefinisikan format log
const logFormat = format.combine(
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.errors({ stack: true }),
  format.splat(),
  format.json(),
  format.prettyPrint()
);

// Konfigurasi log untuk produksi
const prodLogConfig = {
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'schedules-service' },
  transports: [
    new transports.File({ 
      filename: path.join(__dirname, '../logs/error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    new transports.File({ 
      filename: path.join(__dirname, '../logs/combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
};

// Konfigurasi log untuk development
const devLogConfig = {
  level: 'debug',
  format: format.combine(
    format.colorize(),
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.printf(info => `${info.timestamp} ${info.level}: ${info.message}${info.stack ? '\n' + info.stack : ''}`)
  ),
  defaultMeta: { service: 'schedules-service' },
  transports: [
    new transports.Console()
  ]
};

// Pilih konfigurasi berdasarkan environment
const logger = winston.createLogger(
  process.env.NODE_ENV === 'production' ? prodLogConfig : devLogConfig
);

// Pastikan direktori log ada
if (process.env.NODE_ENV === 'production') {
  const fs = require('fs');
  const logDir = path.join(__dirname, '../logs');
  
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
  }
}

/**
 * Middleware untuk logging HTTP requests
 */
function httpLogger(req, res, next) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    logger.info({
      message: `HTTP ${req.method} ${req.originalUrl}`,
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      statusCode: res.statusCode,
      responseTime: `${duration}ms`
    });
  });
  
  next();
}

module.exports = {
  logger,
  httpLogger
};
