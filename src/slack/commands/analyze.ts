import { RespondFn, WebClient } from '@slack/bolt';
import { logger } from '../../utils/logger';
import { WorkspaceCollector } from '../collectors/workspace-collector';
import { SupabaseService } from '../../storage/supabase';

export class AnalyzeCommand {
  private db: SupabaseService;

  constructor(db: SupabaseService) {
    this.db = db;
  }

  async handle(command: any, respond: RespondFn, client: WebClient): Promise<void> {
    try {
      const query = command.text.trim();

      logger.info('Analyze command executed:', { user: command.user_id, query });

      // Send initial response
      await respond({
        text: '🔍 Analyzing workspace for deal information...',
        response_type: 'ephemeral',
      });

      // Create workspace collector
      const collector = new WorkspaceCollector(client, this.db);

      if (query) {
        // Search for specific deal
        const context = await collector.getDealContext(query);
        
        await respond({
          text: `Deal Analysis: ${query}`,
          blocks: [
            {
              type: 'header',
              text: {
                type: 'plain_text',
                text: `📊 Deal Analysis: ${query}`,
              },
            },
            {
              type: 'section',
              fields: [
                {
                  type: 'mrkdwn',
                  text: `*Messages Found:*\n${context.messages.length}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Participants:*\n${context.participants.length}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Channels:*\n${context.channels.length}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Last Activity:*\n${context.lastActivity ? context.lastActivity.toLocaleDateString() : 'N/A'}`,
                },
              ],
            },
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: '*Recent Mentions:*',
              },
            },
            ...context.messages.slice(0, 3).map(msg => ({
              type: 'section' as const,
              text: {
                type: 'mrkdwn' as const,
                text: `> ${msg.text.substring(0, 150)}${msg.text.length > 150 ? '...' : ''}`,
              },
            })),
            {
              type: 'divider',
            },
            {
              type: 'context',
              elements: [
                {
                  type: 'mrkdwn',
                  text: '🤖 Data collected from Slack workspace conversations',
                },
              ],
            },
          ],
        });
      } else {
        // Analyze entire workspace
        const analysis = await collector.analyzeWorkspaceForDeals();
        
        await respond({
          text: 'Workspace Analysis Complete',
          blocks: [
            {
              type: 'header',
              text: {
                type: 'plain_text',
                text: '📊 Workspace Analysis',
              },
            },
            {
              type: 'section',
              fields: [
                {
                  type: 'mrkdwn',
                  text: `*Total Messages:*\n${analysis.totalMessages}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Deal-Related:*\n${analysis.dealRelatedMessages}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Channels Analyzed:*\n${analysis.channels.length}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Active Users:*\n${analysis.topUsers.length}`,
                },
              ],
            },
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*Deal Channels:*\n${analysis.channels.map(ch => `• #${ch}`).join('\n')}`,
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
                  text: '💡 Use `/gtm-analyze [deal-name]` to analyze a specific deal',
                },
              ],
            },
          ],
        });
      }
    } catch (error) {
      logger.error('Error in analyze command:', error);
      await respond({
        text: 'Sorry, an error occurred while analyzing the workspace.',
        response_type: 'ephemeral',
      });
    }
  }
}

// Made with Bob
