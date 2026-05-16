import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';

export class SupabaseService {
  private client: SupabaseClient | null = null;
  private isConnected: boolean = false;

  constructor() {
    // Client will be initialized in connect()
  }

  public async connect(): Promise<void> {
    try {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Supabase credentials not configured');
      }

      this.client = createClient(supabaseUrl, supabaseKey);
      
      // Test connection
      const { error } = await this.client.from('slack_messages').select('count').limit(1);
      
      if (error && error.code !== 'PGRST116') { // PGRST116 = table doesn't exist yet (ok for first run)
        logger.warn('Supabase table not found, will be created on first use');
      }

      this.isConnected = true;
      logger.info('Supabase connected successfully');
    } catch (error) {
      logger.error('Failed to connect to Supabase:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    // Supabase client doesn't need explicit disconnect
    this.isConnected = false;
    logger.info('Supabase disconnected');
  }

  public async query<T = any>(table: string, operation: 'select' | 'insert' | 'update' | 'delete', data?: any): Promise<T[]> {
    if (!this.client) {
      throw new Error('Supabase not connected');
    }

    try {
      let query = this.client.from(table);

      switch (operation) {
        case 'select':
          const { data: selectData, error: selectError } = await query.select('*');
          if (selectError) throw selectError;
          return selectData as T[];

        case 'insert':
          const { data: insertData, error: insertError } = await query.insert(data).select();
          if (insertError) throw insertError;
          return insertData as T[];

        case 'update':
          const { data: updateData, error: updateError } = await query.update(data).select();
          if (updateError) throw updateError;
          return updateData as T[];

        case 'delete':
          const { data: deleteData, error: deleteError } = await query.delete().select();
          if (deleteError) throw deleteError;
          return deleteData as T[];

        default:
          throw new Error(`Unknown operation: ${operation}`);
      }
    } catch (error) {
      logger.error(`Supabase ${operation} error:`, error);
      throw error;
    }
  }

  public async insertMessage(message: {
    channel_id: string;
    user_id: string;
    message_ts: string;
    thread_ts?: string;
    text: string;
    metadata?: any;
  }): Promise<void> {
    if (!this.client) {
      throw new Error('Supabase not connected');
    }

    try {
      const { error } = await this.client
        .from('slack_messages')
        .upsert({
          ...message,
          created_at: new Date().toISOString(),
        }, {
          onConflict: 'message_ts',
        });

      if (error) throw error;
      logger.debug('Message stored in Supabase');
    } catch (error) {
      logger.error('Error storing message:', error);
      // Don't throw - allow bot to continue even if storage fails
    }
  }

  public async searchMessages(query: string, limit: number = 100): Promise<any[]> {
    if (!this.client) {
      throw new Error('Supabase not connected');
    }

    try {
      const { data, error } = await this.client
        .from('slack_messages')
        .select('*')
        .textSearch('text', query)
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      logger.error('Error searching messages:', error);
      return [];
    }
  }

  public async isHealthy(): Promise<boolean> {
    try {
      if (!this.client) {
        return false;
      }
      const { error } = await this.client.from('slack_messages').select('count').limit(1);
      return !error || error.code === 'PGRST116'; // Table not found is ok
    } catch (error) {
      logger.error('Supabase health check failed:', error);
      return false;
    }
  }

  public getClient(): SupabaseClient {
    if (!this.client) {
      throw new Error('Supabase not connected');
    }
    return this.client;
  }
}

// Made with Bob
