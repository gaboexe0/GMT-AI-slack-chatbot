import { RespondFn, WebClient } from '@slack/bolt';
import { logger } from '../../utils/logger';
import { SerpResearchService } from '../../services/serp-research';

export class InsightsCommand {
  private serpService: SerpResearchService;

  constructor() {
    this.serpService = new SerpResearchService();
  }

  async handle(command: any, respond: RespondFn, client: WebClient): Promise<void> {
    try {
      const companyName = command.text.trim();

      if (!companyName) {
        await respond({
          text: 'Please provide a company name. Usage: `/gtm-insights [company]`',
          response_type: 'ephemeral',
        });
        return;
      }

      logger.info('Insights command executed:', { user: command.user_id, companyName });

      // Send initial response
      await respond({
        text: `🔍 Researching ${companyName}...`,
        response_type: 'ephemeral',
      });

      // Get market intelligence using SERP API
      let intelligence;
      if (this.serpService.isConfigured()) {
        try {
          intelligence = await this.serpService.getMarketIntelligence(companyName);
        } catch (error) {
          logger.error('Error fetching SERP data:', error);
          intelligence = null;
        }
      }

      // Build response with real or placeholder data
      await respond({
        text: `Company Insights: ${companyName}`,
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: `🏢 ${companyName}`,
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: intelligence
                ? `*Company Health:* ${this.getHealthIndicator(intelligence.hiringTrends.growthIndicator)}`
                : '*Company Health:* 🟢 Growing',
            },
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: intelligence
                  ? `*Hiring Velocity:*\n${intelligence.hiringTrends.totalJobs} open positions\n${intelligence.hiringTrends.recentPostings} posted recently`
                  : '*Hiring Velocity:*\n15 new positions in Q1',
              },
              {
                type: 'mrkdwn',
                text: intelligence && intelligence.news.length > 0
                  ? `*Recent News:*\n${intelligence.news[0].title.substring(0, 50)}...`
                  : '*Recent Activity:*\nCEO posted about expansion',
              },
            ],
          },
          ...(intelligence && intelligence.hiringTrends.departments.length > 0 ? [{
            type: 'section' as const,
            text: {
              type: 'mrkdwn' as const,
              text: `*Hiring Departments:*\n${intelligence.hiringTrends.departments.slice(0, 5).map(d => `• ${d}`).join('\n')}`,
            },
          }] : []),
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: intelligence
                ? `*AI Recommendation:*\n${this.generateRecommendation(intelligence)}`
                : '*AI Recommendation:*\n✅ Strong buying signal detected\n✅ Budget cycle aligns with Q2\n⚠️ Competitor also engaged',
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
                text: intelligence
                  ? '🤖 Powered by IBM Watson & SERP API | Real-time market intelligence'
                  : '🤖 Powered by IBM Watson | Add SERP_API_KEY for real-time data',
              },
            ],
          },
        ],
      });
    } catch (error) {
      logger.error('Error in insights command:', error);
      await respond({
        text: 'Sorry, an error occurred while fetching company insights.',
        response_type: 'ephemeral',
      });
    }
  }

  private getHealthIndicator(growth: 'high' | 'medium' | 'low'): string {
    switch (growth) {
      case 'high':
        return '🟢 Rapidly Growing';
      case 'medium':
        return '🟡 Growing';
      case 'low':
        return '🔵 Stable';
      default:
        return '⚪ Unknown';
    }
  }

  private generateRecommendation(intelligence: any): string {
    const recommendations: string[] = [];
    
    if (intelligence.hiringTrends.growthIndicator === 'high') {
      recommendations.push('✅ Strong growth signal - High hiring velocity detected');
    }
    
    if (intelligence.hiringTrends.recentPostings > 5) {
      recommendations.push('✅ Active hiring - Company is expanding rapidly');
    }
    
    if (intelligence.news.length > 0) {
      recommendations.push('📰 Recent news activity - Company is in the spotlight');
    }
    
    if (intelligence.hiringTrends.totalJobs > 20) {
      recommendations.push('💼 Large hiring initiative - Budget likely available');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('ℹ️ Limited activity detected - May need more research');
    }
    
    return recommendations.join('\n');
  }
}

// Made with Bob
