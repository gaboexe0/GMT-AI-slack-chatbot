import express, { Express } from 'express';
import { SlackBot } from './slack/bot';
import { SupabaseService } from './storage/supabase';
import { RedisService } from './storage/redis';
import { logger } from './utils/logger';

export class App {
  private expressApp: Express;
  private slackBot: SlackBot;
  private database: SupabaseService;
  private redis: RedisService | null;
  private port: number;

  constructor() {
    this.port = parseInt(process.env.PORT || '3000', 10);
    this.expressApp = express();
    this.database = new SupabaseService();
    this.redis = process.env.REDIS_HOST ? new RedisService() : null;
    this.slackBot = new SlackBot(this.database);
    
    this.setupExpress();
  }

  private setupExpress(): void {
    // Middleware
    this.expressApp.use(express.json());
    this.expressApp.use(express.urlencoded({ extended: true }));

    // Health check endpoint
    this.expressApp.get('/health', (req, res) => {
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV,
      });
    });

    // Ready check endpoint
    this.expressApp.get('/ready', async (req, res) => {
      try {
          const dbHealthy = await this.database.isHealthy();
          const redisHealthy = this.redis ? await this.redis.isHealthy() : true;
          
          if (dbHealthy && redisHealthy) {
            res.status(200).json({
              status: 'ready',
              database: 'connected',
              redis: this.redis ? 'connected' : 'not configured',
            });
          } else {
            res.status(503).json({
              status: 'not ready',
              database: dbHealthy ? 'connected' : 'disconnected',
              redis: this.redis ? (redisHealthy ? 'connected' : 'disconnected') : 'not configured',
            });
          }
      } catch (error) {
        logger.error('Ready check failed:', error);
        res.status(503).json({
          status: 'error',
          message: 'Service not ready',
        });
      }
    });

    // API info endpoint
    this.expressApp.get('/', (req, res) => {
      res.json({
        name: 'GTM Intelligence Bot',
        version: '1.0.0',
        description: 'AI-powered GTM Intelligence Bot for Slack',
        endpoints: {
          health: '/health',
          ready: '/ready',
        },
      });
    });

    // 404 handler
    this.expressApp.use((req, res) => {
      res.status(404).json({
        error: 'Not Found',
        message: `Cannot ${req.method} ${req.path}`,
      });
    });

    // Error handler
    this.expressApp.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
      logger.error('Express error:', err);
      res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred',
      });
    });
  }

  public async start(): Promise<void> {
    try {
      logger.info('Starting GTM Intelligence Bot...');

      // Connect to database
      logger.info('Connecting to database...');
      await this.database.connect();
      logger.info('Database connected successfully');

      // Connect to Redis (optional)
      if (this.redis) {
        logger.info('Connecting to Redis...');
        await this.redis.connect();
        logger.info('Redis connected successfully');
      } else {
        logger.info('Redis not configured, skipping cache layer');
      }

      // Start Slack bot
      logger.info('Starting Slack bot...');
      await this.slackBot.start();
      logger.info('Slack bot started successfully');

      // Start Express server
      this.expressApp.listen(this.port, () => {
        logger.info(`Express server listening on port ${this.port}`);
        logger.info(`Environment: ${process.env.NODE_ENV}`);
        logger.info('GTM Intelligence Bot is ready! 🚀');
      });
    } catch (error) {
      logger.error('Failed to start application:', error);
      throw error;
    }
  }

  public async stop(): Promise<void> {
    try {
      logger.info('Stopping GTM Intelligence Bot...');

      // Stop Slack bot
      if (this.slackBot) {
        await this.slackBot.stop();
        logger.info('Slack bot stopped');
      }

      // Disconnect from Redis
      if (this.redis) {
        await this.redis.disconnect();
        logger.info('Redis disconnected');
      }

      // Disconnect from database
      if (this.database) {
        await this.database.disconnect();
        logger.info('Database disconnected');
      }

      logger.info('GTM Intelligence Bot stopped successfully');
    } catch (error) {
      logger.error('Error stopping application:', error);
      throw error;
    }
  }
}

// Made with Bob
