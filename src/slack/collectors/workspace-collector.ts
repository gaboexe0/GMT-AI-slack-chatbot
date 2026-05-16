import { WebClient } from '@slack/web-api';
import { logger } from '../../utils/logger';
import { SupabaseService } from '../../storage/supabase';

interface SlackMessage {
  type: string;
  user: string;
  text: string;
  ts: string;
  thread_ts?: string;
  channel?: string;
}

interface ChannelInfo {
  id: string;
  name: string;
  is_channel: boolean;
  is_private: boolean;
  is_archived: boolean;
}

export class WorkspaceCollector {
  private client: WebClient;
  private db: SupabaseService;

  constructor(client: WebClient, db: SupabaseService) {
    this.client = client;
    this.db = db;
  }

  /**
   * Collect all public channels in the workspace
   */
  async collectChannels(): Promise<ChannelInfo[]> {
    try {
      logger.info('Collecting workspace channels...');
      
      const result = await this.client.conversations.list({
        types: 'public_channel,private_channel',
        exclude_archived: true,
        limit: 1000,
      });

      const channels = result.channels as ChannelInfo[];
      logger.info(`Found ${channels.length} channels`);
      
      return channels;
    } catch (error) {
      logger.error('Error collecting channels:', error);
      throw error;
    }
  }

  /**
   * Collect messages from a specific channel
   */
  async collectChannelMessages(channelId: string, limit: number = 100): Promise<SlackMessage[]> {
    try {
      logger.info(`Collecting messages from channel ${channelId}...`);
      
      const result = await this.client.conversations.history({
        channel: channelId,
        limit,
      });

      const messages = result.messages as SlackMessage[];
      logger.info(`Collected ${messages.length} messages from channel ${channelId}`);
      
      return messages;
    } catch (error) {
      logger.error(`Error collecting messages from channel ${channelId}:`, error);
      return [];
    }
  }

  /**
   * Collect thread replies for a message
   */
  async collectThreadReplies(channelId: string, threadTs: string): Promise<SlackMessage[]> {
    try {
      const result = await this.client.conversations.replies({
        channel: channelId,
        ts: threadTs,
      });

      const messages = result.messages as SlackMessage[];
      return messages.slice(1); // Exclude the parent message
    } catch (error) {
      logger.error(`Error collecting thread replies:`, error);
      return [];
    }
  }

  /**
   * Search for deal-related messages in the workspace
   */
  async searchDealMessages(query: string): Promise<SlackMessage[]> {
    try {
      logger.info(`Searching for messages with query: ${query}`);
      
      const result = await this.client.search.messages({
        query,
        count: 100,
      });

      if (!result.messages || !result.messages.matches) {
        return [];
      }

      const messages = result.messages.matches as SlackMessage[];
      logger.info(`Found ${messages.length} messages matching query`);
      
      return messages;
    } catch (error) {
      logger.error('Error searching messages:', error);
      return [];
    }
  }

  /**
   * Collect user information
   */
  async collectUserInfo(userId: string) {
    try {
      const result = await this.client.users.info({
        user: userId,
      });

      return result.user;
    } catch (error) {
      logger.error(`Error collecting user info for ${userId}:`, error);
      return null;
    }
  }

  /**
   * Extract deal information from messages
   */
  async extractDealsFromMessages(messages: SlackMessage[]): Promise<any[]> {
    const deals: any[] = [];
    
    // Keywords that indicate deal-related conversations
    const dealKeywords = [
      'deal', 'proposal', 'contract', 'quote', 'pricing',
      'customer', 'client', 'prospect', 'opportunity',
      'close', 'won', 'lost', 'negotiation', 'demo',
      'meeting', 'call', 'follow-up', 'budget'
    ];

    for (const message of messages) {
      const text = message.text.toLowerCase();
      
      // Check if message contains deal-related keywords
      const hasDealKeywords = dealKeywords.some(keyword => text.includes(keyword));
      
      if (hasDealKeywords) {
        deals.push({
          message_ts: message.ts,
          thread_ts: message.thread_ts,
          user: message.user,
          text: message.text,
          channel: message.channel,
          extracted_at: new Date(),
        });
      }
    }

    logger.info(`Extracted ${deals.length} potential deal-related messages`);
    return deals;
  }

  /**
   * Store collected messages in database
   */
  async storeMessages(messages: SlackMessage[], channelId: string): Promise<void> {
    try {
      for (const message of messages) {
        await this.db.query(
          `INSERT INTO slack_messages (channel_id, user_id, message_ts, thread_ts, text, metadata, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, NOW())
           ON CONFLICT (message_ts) DO UPDATE SET
           text = EXCLUDED.text,
           metadata = EXCLUDED.metadata`,
          [
            channelId,
            message.user,
            message.ts,
            message.thread_ts || null,
            message.text,
            JSON.stringify({ type: message.type }),
          ]
        );
      }
      
      logger.info(`Stored ${messages.length} messages in database`);
    } catch (error) {
      logger.error('Error storing messages:', error);
      throw error;
    }
  }

  /**
   * Analyze workspace for deal patterns
   */
  async analyzeWorkspaceForDeals(): Promise<{
    totalMessages: number;
    dealRelatedMessages: number;
    channels: string[];
    topUsers: string[];
  }> {
    try {
      logger.info('Analyzing workspace for deal patterns...');
      
      // Get all channels
      const channels = await this.collectChannels();
      const dealChannels = channels.filter(ch => 
        ch.name.includes('deal') || 
        ch.name.includes('sales') || 
        ch.name.includes('customer')
      );

      let totalMessages = 0;
      let allDealMessages: SlackMessage[] = [];

      // Collect messages from deal-related channels
      for (const channel of dealChannels) {
        const messages = await this.collectChannelMessages(channel.id, 100);
        totalMessages += messages.length;
        
        const dealMessages = await this.extractDealsFromMessages(messages);
        allDealMessages = allDealMessages.concat(dealMessages);
        
        // Store messages in database
        await this.storeMessages(messages, channel.id);
      }

      // Count unique users
      const uniqueUsers = [...new Set(allDealMessages.map(m => m.user))];

      logger.info('Workspace analysis complete', {
        totalMessages,
        dealRelatedMessages: allDealMessages.length,
        channels: dealChannels.length,
        users: uniqueUsers.length,
      });

      return {
        totalMessages,
        dealRelatedMessages: allDealMessages.length,
        channels: dealChannels.map(ch => ch.name),
        topUsers: uniqueUsers.slice(0, 10),
      };
    } catch (error) {
      logger.error('Error analyzing workspace:', error);
      throw error;
    }
  }

  /**
   * Get deal context from Slack conversations
   */
  async getDealContext(dealName: string): Promise<{
    messages: SlackMessage[];
    participants: string[];
    channels: string[];
    lastActivity: Date | null;
  }> {
    try {
      logger.info(`Getting context for deal: ${dealName}`);
      
      // Search for messages mentioning the deal
      const messages = await this.searchDealMessages(dealName);
      
      // Extract unique participants and channels
      const participants = [...new Set(messages.map(m => m.user))];
      const channels = [...new Set(messages.map(m => m.channel).filter(Boolean))];
      
      // Get last activity timestamp
      const lastActivity = messages.length > 0 
        ? new Date(parseFloat(messages[0].ts) * 1000)
        : null;

      return {
        messages,
        participants,
        channels,
        lastActivity,
      };
    } catch (error) {
      logger.error(`Error getting deal context for ${dealName}:`, error);
      throw error;
    }
  }

  /**
   * Monitor workspace for new deal mentions (real-time)
   */
  async monitorForDealMentions(callback: (message: SlackMessage) => void): Promise<void> {
    logger.info('Starting real-time workspace monitoring...');
    
    // This would be implemented with Slack Events API
    // For now, we'll use polling as a fallback
    setInterval(async () => {
      try {
        const channels = await this.collectChannels();
        
        for (const channel of channels.slice(0, 5)) { // Monitor top 5 channels
          const messages = await this.collectChannelMessages(channel.id, 10);
          const dealMessages = await this.extractDealsFromMessages(messages);
          
          for (const message of dealMessages) {
            callback(message as SlackMessage);
          }
        }
      } catch (error) {
        logger.error('Error in workspace monitoring:', error);
      }
    }, 60000); // Check every minute
  }
}

// Made with Bob
