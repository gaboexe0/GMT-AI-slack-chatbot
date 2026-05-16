import axios from 'axios';
import { logger } from '../utils/logger';

interface SerpSearchParams {
  q: string;
  engine?: string;
  location?: string;
  num?: number;
}

interface CompanyInfo {
  name: string;
  description?: string;
  website?: string;
  industry?: string;
  size?: string;
  founded?: string;
  headquarters?: string;
  news?: NewsItem[];
  jobs?: JobPosting[];
}

interface NewsItem {
  title: string;
  link: string;
  snippet: string;
  date?: string;
  source?: string;
}

interface JobPosting {
  title: string;
  company: string;
  location: string;
  description: string;
  posted_date?: string;
  source?: string;
}

export class SerpResearchService {
  private apiKey: string;
  private endpoint: string;

  constructor() {
    this.apiKey = process.env.SERP_API_KEY || '';
    this.endpoint = process.env.SERP_API_ENDPOINT || 'https://serpapi.com/search';
    
    if (!this.apiKey) {
      logger.warn('SERP_API_KEY not configured. Company research features will be limited.');
    }
  }

  /**
   * Search for company information
   */
  async searchCompany(companyName: string): Promise<CompanyInfo> {
    try {
      logger.info(`Researching company: ${companyName}`);

      const response = await axios.get(this.endpoint, {
        params: {
          q: companyName,
          api_key: this.apiKey,
          engine: 'google',
          num: 10,
        },
      });

      const data = response.data;
      
      // Extract company information from search results
      const companyInfo: CompanyInfo = {
        name: companyName,
        description: this.extractDescription(data),
        website: this.extractWebsite(data),
        industry: this.extractIndustry(data),
        news: this.extractNews(data),
      };

      logger.info(`Company research complete for: ${companyName}`);
      return companyInfo;
    } catch (error) {
      logger.error(`Error researching company ${companyName}:`, error);
      throw error;
    }
  }

  /**
   * Search for company news
   */
  async searchCompanyNews(companyName: string, limit: number = 5): Promise<NewsItem[]> {
    try {
      logger.info(`Searching news for: ${companyName}`);

      const response = await axios.get(this.endpoint, {
        params: {
          q: `${companyName} news`,
          api_key: this.apiKey,
          engine: 'google_news',
          num: limit,
        },
      });

      const news = this.extractNews(response.data);
      logger.info(`Found ${news.length} news items for ${companyName}`);
      
      return news;
    } catch (error) {
      logger.error(`Error searching news for ${companyName}:`, error);
      return [];
    }
  }

  /**
   * Search for company job postings
   */
  async searchCompanyJobs(companyName: string, limit: number = 10): Promise<JobPosting[]> {
    try {
      logger.info(`Searching jobs for: ${companyName}`);

      const response = await axios.get(this.endpoint, {
        params: {
          q: `${companyName} jobs`,
          api_key: this.apiKey,
          engine: 'google_jobs',
          num: limit,
        },
      });

      const jobs = this.extractJobs(response.data);
      logger.info(`Found ${jobs.length} job postings for ${companyName}`);
      
      return jobs;
    } catch (error) {
      logger.error(`Error searching jobs for ${companyName}:`, error);
      return [];
    }
  }

  /**
   * Get company hiring trends
   */
  async getHiringTrends(companyName: string): Promise<{
    totalJobs: number;
    departments: string[];
    locations: string[];
    recentPostings: number;
    growthIndicator: 'high' | 'medium' | 'low';
  }> {
    try {
      const jobs = await this.searchCompanyJobs(companyName, 50);
      
      // Analyze job postings
      const departments = [...new Set(jobs.map(j => this.extractDepartment(j.title)))];
      const locations = [...new Set(jobs.map(j => j.location))];
      
      // Count recent postings (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentPostings = jobs.filter(j => {
        if (!j.posted_date) return false;
        const postDate = new Date(j.posted_date);
        return postDate >= thirtyDaysAgo;
      }).length;

      // Determine growth indicator
      let growthIndicator: 'high' | 'medium' | 'low' = 'low';
      if (jobs.length > 20) growthIndicator = 'high';
      else if (jobs.length > 10) growthIndicator = 'medium';

      return {
        totalJobs: jobs.length,
        departments: departments.filter(Boolean),
        locations: locations.filter(Boolean),
        recentPostings,
        growthIndicator,
      };
    } catch (error) {
      logger.error(`Error analyzing hiring trends for ${companyName}:`, error);
      return {
        totalJobs: 0,
        departments: [],
        locations: [],
        recentPostings: 0,
        growthIndicator: 'low',
      };
    }
  }

  /**
   * Search for person/contact information
   */
  async searchPerson(name: string, company?: string): Promise<any> {
    try {
      const query = company ? `${name} ${company}` : name;
      logger.info(`Searching for person: ${query}`);

      const response = await axios.get(this.endpoint, {
        params: {
          q: query,
          api_key: this.apiKey,
          engine: 'google',
          num: 5,
        },
      });

      return {
        name,
        company,
        results: response.data.organic_results || [],
      };
    } catch (error) {
      logger.error(`Error searching for person ${name}:`, error);
      return null;
    }
  }

  /**
   * Get market intelligence for a company
   */
  async getMarketIntelligence(companyName: string): Promise<{
    news: NewsItem[];
    jobs: JobPosting[];
    hiringTrends: any;
    competitors: string[];
  }> {
    try {
      logger.info(`Getting market intelligence for: ${companyName}`);

      const [news, jobs, hiringTrends] = await Promise.all([
        this.searchCompanyNews(companyName, 5),
        this.searchCompanyJobs(companyName, 10),
        this.getHiringTrends(companyName),
      ]);

      // Extract potential competitors from news
      const competitors = this.extractCompetitors(news);

      return {
        news,
        jobs,
        hiringTrends,
        competitors,
      };
    } catch (error) {
      logger.error(`Error getting market intelligence for ${companyName}:`, error);
      throw error;
    }
  }

  // Helper methods

  private extractDescription(data: any): string | undefined {
    if (data.knowledge_graph?.description) {
      return data.knowledge_graph.description;
    }
    if (data.organic_results?.[0]?.snippet) {
      return data.organic_results[0].snippet;
    }
    return undefined;
  }

  private extractWebsite(data: any): string | undefined {
    if (data.knowledge_graph?.website) {
      return data.knowledge_graph.website;
    }
    if (data.organic_results?.[0]?.link) {
      return data.organic_results[0].link;
    }
    return undefined;
  }

  private extractIndustry(data: any): string | undefined {
    if (data.knowledge_graph?.type) {
      return data.knowledge_graph.type;
    }
    return undefined;
  }

  private extractNews(data: any): NewsItem[] {
    const news: NewsItem[] = [];
    
    if (data.news_results) {
      for (const item of data.news_results) {
        news.push({
          title: item.title,
          link: item.link,
          snippet: item.snippet || '',
          date: item.date,
          source: item.source,
        });
      }
    }

    return news;
  }

  private extractJobs(data: any): JobPosting[] {
    const jobs: JobPosting[] = [];
    
    if (data.jobs_results) {
      for (const item of data.jobs_results) {
        jobs.push({
          title: item.title,
          company: item.company_name,
          location: item.location,
          description: item.description || '',
          posted_date: item.detected_extensions?.posted_at,
          source: item.via,
        });
      }
    }

    return jobs;
  }

  private extractDepartment(jobTitle: string): string {
    const title = jobTitle.toLowerCase();
    
    if (title.includes('engineer') || title.includes('developer') || title.includes('technical')) {
      return 'Engineering';
    }
    if (title.includes('sales') || title.includes('account')) {
      return 'Sales';
    }
    if (title.includes('marketing')) {
      return 'Marketing';
    }
    if (title.includes('product')) {
      return 'Product';
    }
    if (title.includes('design')) {
      return 'Design';
    }
    if (title.includes('hr') || title.includes('people')) {
      return 'HR';
    }
    if (title.includes('finance') || title.includes('accounting')) {
      return 'Finance';
    }
    
    return 'Other';
  }

  private extractCompetitors(news: NewsItem[]): string[] {
    // Simple competitor extraction from news snippets
    // In a real implementation, this would use NLP
    const competitors: Set<string> = new Set();
    
    for (const item of news) {
      const text = `${item.title} ${item.snippet}`.toLowerCase();
      
      // Look for competitor keywords
      if (text.includes('competitor') || text.includes('rival') || text.includes('vs')) {
        // Extract company names (simplified)
        const words = text.split(' ');
        for (let i = 0; i < words.length; i++) {
          if (words[i] === 'vs' || words[i] === 'versus') {
            if (words[i + 1]) {
              competitors.add(words[i + 1]);
            }
          }
        }
      }
    }
    
    return Array.from(competitors).slice(0, 5);
  }

  /**
   * Check if SERP API is configured
   */
  isConfigured(): boolean {
    return !!this.apiKey;
  }
}

// Made with Bob
