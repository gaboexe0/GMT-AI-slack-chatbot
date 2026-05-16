import dotenv from 'dotenv';
import { App } from './app';
import { logger } from './utils/logger';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'SLACK_BOT_TOKEN',
  'SLACK_APP_TOKEN',
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
];

// Optional but recommended variables
const recommendedVars = [
  'WATSON_ASSISTANT_API_KEY',
  'SERP_API_KEY',
];

const missingRecommended = recommendedVars.filter((envVar) => !process.env[envVar]);
if (missingRecommended.length > 0) {
  logger.warn(`Recommended variables not configured: ${missingRecommended.join(', ')}`);
  logger.info('Bot will run with limited features. Add these for full functionality.');
}

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  logger.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  logger.info('Please copy .env.example to .env and fill in the required values');
  process.exit(1);
}

// Initialize application
const app = new App();

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`${signal} received, starting graceful shutdown...`);
  
  try {
    await app.stop();
    logger.info('Application stopped successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown:', error);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

// Start application
app.start().catch((error) => {
  logger.error('Failed to start application:', error);
  process.exit(1);
});

// Made with Bob
