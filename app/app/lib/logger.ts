import pino from 'pino';

// Create a simple logger instance. In production you might want to write to file.
export const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
});
