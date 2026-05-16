-- GTM Intelligence Bot Database Schema
-- PostgreSQL 15+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE deal_stage AS ENUM (
    'lead',
    'qualified',
    'demo',
    'proposal',
    'negotiation',
    'closed_won',
    'closed_lost'
);

CREATE TYPE contact_role AS ENUM (
    'champion',
    'decision_maker',
    'influencer',
    'user',
    'blocker'
);

CREATE TYPE engagement_type AS ENUM (
    'email',
    'meeting',
    'call',
    'demo',
    'proposal',
    'contract'
);

-- Companies table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255),
    industry VARCHAR(100),
    size VARCHAR(50),
    location VARCHAR(255),
    linkedin_url VARCHAR(500),
    crm_id VARCHAR(255),
    health_score INTEGER DEFAULT 0,
    hiring_velocity INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Contacts table
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255),
    role contact_role,
    linkedin_url VARCHAR(500),
    phone VARCHAR(50),
    crm_id VARCHAR(255),
    engagement_score INTEGER DEFAULT 0,
    sentiment_score DECIMAL(3,2) DEFAULT 0.0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Deals table
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    stage deal_stage NOT NULL DEFAULT 'lead',
    value DECIMAL(15,2),
    probability INTEGER DEFAULT 0,
    close_date DATE,
    owner_id VARCHAR(255),
    crm_id VARCHAR(255),
    deal_score INTEGER DEFAULT 0,
    engagement_score INTEGER DEFAULT 0,
    timing_score INTEGER DEFAULT 0,
    fit_score INTEGER DEFAULT 0,
    momentum_score INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Engagements table
CREATE TABLE engagements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
    type engagement_type NOT NULL,
    subject VARCHAR(500),
    description TEXT,
    sentiment_score DECIMAL(3,2),
    engagement_date TIMESTAMP WITH TIME ZONE NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Emails table
CREATE TABLE emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
    deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
    subject VARCHAR(500),
    body TEXT,
    from_email VARCHAR(255),
    to_email VARCHAR(255),
    cc_emails TEXT[],
    sent_at TIMESTAMP WITH TIME ZONE,
    received_at TIMESTAMP WITH TIME ZONE,
    is_outbound BOOLEAN DEFAULT false,
    is_opened BOOLEAN DEFAULT false,
    is_replied BOOLEAN DEFAULT false,
    sentiment_score DECIMAL(3,2),
    tone VARCHAR(50),
    external_id VARCHAR(255),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Job postings table
CREATE TABLE job_postings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    department VARCHAR(100),
    location VARCHAR(255),
    description TEXT,
    posted_date DATE,
    source VARCHAR(100),
    external_url VARCHAR(500),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insights table
CREATE TABLE insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    confidence DECIMAL(3,2),
    priority INTEGER DEFAULT 0,
    is_actionable BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Recommendations table
CREATE TABLE recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    action VARCHAR(255) NOT NULL,
    reason TEXT,
    priority INTEGER DEFAULT 0,
    confidence DECIMAL(3,2),
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Patterns table
CREATE TABLE patterns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    pattern_data JSONB NOT NULL,
    confidence DECIMAL(3,2),
    sample_size INTEGER,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Slack messages table
CREATE TABLE slack_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    message_ts VARCHAR(255) NOT NULL,
    thread_ts VARCHAR(255),
    text TEXT,
    deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Sync logs table
CREATE TABLE sync_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    records_synced INTEGER DEFAULT 0,
    error_message TEXT,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_companies_domain ON companies(domain);
CREATE INDEX idx_companies_crm_id ON companies(crm_id);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_contacts_company_id ON contacts(company_id);
CREATE INDEX idx_contacts_crm_id ON contacts(crm_id);
CREATE INDEX idx_deals_company_id ON deals(company_id);
CREATE INDEX idx_deals_stage ON deals(stage);
CREATE INDEX idx_deals_crm_id ON deals(crm_id);
CREATE INDEX idx_deals_close_date ON deals(close_date);
CREATE INDEX idx_engagements_deal_id ON engagements(deal_id);
CREATE INDEX idx_engagements_contact_id ON engagements(contact_id);
CREATE INDEX idx_engagements_date ON engagements(engagement_date);
CREATE INDEX idx_emails_contact_id ON emails(contact_id);
CREATE INDEX idx_emails_deal_id ON emails(deal_id);
CREATE INDEX idx_emails_sent_at ON emails(sent_at);
CREATE INDEX idx_job_postings_company_id ON job_postings(company_id);
CREATE INDEX idx_job_postings_posted_date ON job_postings(posted_date);
CREATE INDEX idx_insights_deal_id ON insights(deal_id);
CREATE INDEX idx_recommendations_deal_id ON recommendations(deal_id);
CREATE INDEX idx_slack_messages_channel_id ON slack_messages(channel_id);
CREATE INDEX idx_slack_messages_deal_id ON slack_messages(deal_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON contacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deals_updated_at BEFORE UPDATE ON deals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patterns_updated_at BEFORE UPDATE ON patterns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for development
INSERT INTO companies (name, domain, industry, size, location) VALUES
    ('Acme Corporation', 'acme.com', 'Technology', '500-1000', 'San Francisco, CA'),
    ('TechStart Inc', 'techstart.io', 'SaaS', '50-100', 'Austin, TX'),
    ('Global Solutions', 'globalsolutions.com', 'Consulting', '1000+', 'New York, NY');

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO admin;

-- Made with Bob
