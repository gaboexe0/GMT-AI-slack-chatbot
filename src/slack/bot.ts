import { App, LogLevel } from '@slack/bolt';
import { logger } from '../utils/logger';
import { StatusCommand } from './commands/status';
import { InsightsCommand } from './commands/insights';
import { SyncCommand } from './commands/sync';
import { AnalyzeCommand } from './commands/analyze';
import { WorkspaceCollector } from './collectors/workspace-collector';
import { SupabaseService } from '../storage/supabase';

export class SlackBot {
  private app: App;
  private isRunning: boolean = false;
  private db: SupabaseService;
  private workspaceCollector: WorkspaceCollector | null = null;

  constructor(db: SupabaseService) {
    this.db = db;
    this.app = new App({
      token: process.env.SLACK_BOT_TOKEN,
      appToken: process.env.SLACK_APP_TOKEN,
      socketMode: true,
      logLevel: process.env.NODE_ENV === 'development' ? LogLevel.DEBUG : LogLevel.INFO,
    });

    this.setupCommands();
    this.setupEvents();
    this.setupMiddleware();
  }

  private setupMiddleware(): void {
    // Log all incoming events
    this.app.use(async ({ payload, next }) => {
      logger.debug('Received Slack event:', { type: payload.type });
      await next();
    });
  }

  private setupCommands(): void {
    // /gtm-status command
    this.app.command('/gtm-status', async ({ command, ack, respond, client }) => {
      await ack();
      const statusCommand = new StatusCommand();
      await statusCommand.handle(command, respond, client);
    });

    // /gtm-insights command
    this.app.command('/gtm-insights', async ({ command, ack, respond, client }) => {
      await ack();
      const insightsCommand = new InsightsCommand();
      await insightsCommand.handle(command, respond, client);
    });

    // /gtm-sync command
    this.app.command('/gtm-sync', async ({ command, ack, respond, client }) => {
      await ack();
      const syncCommand = new SyncCommand();
      await syncCommand.handle(command, respond, client);
    });

    // /gtm-analyze command
    this.app.command('/gtm-analyze', async ({ command, ack, respond, client }) => {
      await ack();
      const analyzeCommand = new AnalyzeCommand(this.db);
      await analyzeCommand.handle(command, respond, client);
    });

    // /gtm-help command
    this.app.command('/gtm-help', async ({ ack, respond }) => {
      await ack();
      await respond({
        text: 'GTM Intelligence Bot - Available Commands',
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: '🤖 GTM Intelligence Bot',
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: '*Available Commands:*',
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: '• `/gtm-status [deal-name]` - Get deal status and insights\n' +
                    '• `/gtm-insights [company]` - Get company intelligence\n' +
                    '• `/gtm-analyze [deal-name]` - Analyze workspace for deal info\n' +
                    '• `/gtm-sync` - Sync data from all sources\n' +
                    '• `/gtm-help` - Show this help message',
            },
          },
          {
            type: 'divider',
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: 'Powered by IBM Watson AI | Version 1.0.0',
              },
            ],
          },
        ],
      });
    });
  }

  private setupEvents(): void {
    // Handle app mentions
    this.app.event('app_mention', async ({ event, client, say }) => {
      try {
        logger.info('App mentioned:', { user: event.user, text: event.text });
        
        await say({
          text: `Hi <@${event.user}>! I'm the GTM Intelligence Bot. Use \`/gtm-help\` to see available commands.`,
          thread_ts: event.ts,
        });
      } catch (error) {
        logger.error('Error handling app mention:', error);
      }
    });

    // Handle direct messages
    this.app.message(async ({ message, say }) => {
      try {
        // Only respond to direct messages (not in channels)
        if ('channel_type' in message && message.channel_type === 'im') {
          logger.info('Direct message received:', { user: message.user });
          
          await say({
            text: 'Hello! I\'m the GTM Intelligence Bot. Use `/gtm-help` to see what I can do for you.',
          });
        }
      } catch (error) {
        logger.error('Error handling message:', error);
      }
    });
  }

  public async start(): Promise<void> {
    try {
      if (this.isRunning) {
        logger.warn('Slack bot is already running');
        return;
      }

      await this.app.start();
      this.isRunning = true;
      logger.info('⚡️ Slack bot is running in Socket Mode');
    } catch (error) {
      logger.error('Failed to start Slack bot:', error);
      throw error;
    }
  }

  public async stop(): Promise<void> {
    try {
      if (!this.isRunning) {
        logger.warn('Slack bot is not running');
        return;
      }

      await this.app.stop();
      this.isRunning = false;
      logger.info('Slack bot stopped');
    } catch (error) {
      logger.error('Error stopping Slack bot:', error);
      throw error;
    }
  }

  public getApp(): App {
    return this.app;
  }
}

// Made with Bob
