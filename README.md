# 🤖 GTM Intelligence Bot

AI-powered GTM Intelligence Bot for Slack with IBM Watson integration. Built for the IBM Hackathon.

## 📋 Overview

The GTM Intelligence Bot is an AI-powered assistant that helps sales teams, founders, and investors close deals faster by:

- 🔍 **Collecting data** from multiple sources (CRM, Notion, Email, LinkedIn, Job Portals)
- 🧠 **Analyzing patterns** using IBM Watson AI (Assistant, Discovery, NLP)
- 📊 **Providing insights** through interactive Slack Canvas dashboards
- 🎯 **Recommending actions** based on deal scoring and pattern recognition
- ⚡ **Real-time updates** via MCP (Model Context Protocol) integration

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Slack Interface                          │
│              (Bot Commands + Canvas Dashboards)              │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                  IBM Watson AI Layer                         │
│     (Assistant + Discovery + NLP + Tone Analyzer)            │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│              MCP Integration Layer                           │
│   (CRM + Notion + Email + LinkedIn + Job Portals)            │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│              Intelligence Engine                             │
│  (Pattern Recognition + Scoring + Recommendations)           │
└──────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Slack workspace with admin access
- IBM Cloud account (for Watson services)
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd gtm-intelligence-bot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and fill in your credentials
# You'll need:
# - Slack Bot Token and App Token
# - IBM Watson API keys
# - Database credentials
# - CRM API keys (Salesforce/HubSpot)
# - Notion API key
# - Email API credentials
```

### 4. Set Up Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Click "Create New App" → "From scratch"
3. Name it "GTM Intelligence Bot" and select your workspace
4. Enable **Socket Mode** in Settings → Socket Mode
5. Add **Bot Token Scopes**:
   - `app_mentions:read`
   - `chat:write`
   - `commands`
   - `im:history`
   - `channels:history`
6. Create **Slash Commands**:
   - `/gtm-status` - Get deal status
   - `/gtm-insights` - Get company insights
   - `/gtm-sync` - Sync data sources
   - `/gtm-help` - Show help
7. Install app to workspace
8. Copy **Bot Token** (starts with `xoxb-`) to `.env`
9. Copy **App Token** (starts with `xapp-`) to `.env`

### 5. Set Up IBM Watson Services

1. Go to [cloud.ibm.com](https://cloud.ibm.com)
2. Create instances of:
   - Watson Assistant
   - Watson Discovery
   - Watson Natural Language Understanding
3. Copy API keys and URLs to `.env`

### 6. Start with Docker

```bash
# Start all services (PostgreSQL, Redis, RabbitMQ, MCP servers)
npm run docker:up

# View logs
npm run docker:logs

# Stop services
npm run docker:down
```

### 7. Run the Application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

### 8. Verify Installation

1. Check health endpoint: `http://localhost:3000/health`
2. Check ready endpoint: `http://localhost:3000/ready`
3. In Slack, type `/gtm-help` to see available commands

## 📁 Project Structure

```
gtm-intelligence-bot/
├── src/
│   ├── slack/              # Slack bot implementation
│   │   ├── bot.ts          # Main bot setup
│   │   ├── commands/       # Slash command handlers
│   │   ├── events/         # Event listeners
│   │   └── canvas/         # Canvas rendering
│   ├── watson/             # IBM Watson integration
│   │   ├── assistant/      # Watson Assistant
│   │   ├── discovery/      # Watson Discovery
│   │   └── nlp/            # Watson NLP
│   ├── mcp/                # MCP integration layer
│   │   ├── router/         # MCP orchestrator
│   │   ├── crm/            # CRM MCP server
│   │   ├── notion/         # Notion MCP server
│   │   ├── email/          # Email MCP server
│   │   ├── linkedin/       # LinkedIn MCP server
│   │   └── jobs/           # Job portal MCP server
│   ├── intelligence/       # Intelligence engine
│   │   ├── patterns/       # Pattern recognition
│   │   ├── scoring/        # Deal scoring
│   │   └── recommendations/# Recommendation engine
│   ├── storage/            # Data storage
│   │   ├── database.ts     # PostgreSQL
│   │   └── redis.ts        # Redis cache
│   ├── utils/              # Utilities
│   │   └── logger.ts       # Winston logger
│   ├── app.ts              # Application setup
│   └── index.ts            # Entry point
├── mcp-servers/            # Standalone MCP servers
├── scripts/                # Database scripts
├── tests/                  # Test files
├── docs/                   # Documentation
├── docker-compose.yml      # Docker services
├── Dockerfile              # Application container
├── package.json            # Dependencies
└── tsconfig.json           # TypeScript config
```

## 🎯 Available Commands

### Slack Commands

- `/gtm-status [deal-name]` - Get deal status and AI insights
- `/gtm-insights [company]` - Get company intelligence and recommendations
- `/gtm-sync` - Sync data from all sources
- `/gtm-help` - Show help message

### NPM Scripts

```bash
npm run dev              # Start in development mode
npm run build            # Build TypeScript
npm start                # Start production server
npm test                 # Run tests
npm run lint             # Lint code
npm run docker:up        # Start Docker services
npm run docker:down      # Stop Docker services
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed database with sample data
```

## 🔧 Configuration

### Environment Variables

See `.env.example` for all available configuration options.

**Required:**
- `SLACK_BOT_TOKEN` - Slack bot token
- `SLACK_APP_TOKEN` - Slack app token
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - Database config
- `WATSON_ASSISTANT_API_KEY`, `WATSON_ASSISTANT_URL` - Watson Assistant
- `WATSON_DISCOVERY_API_KEY`, `WATSON_DISCOVERY_URL` - Watson Discovery
- `WATSON_NLP_API_KEY`, `WATSON_NLP_URL` - Watson NLP

**Optional:**
- CRM credentials (Salesforce, HubSpot)
- Notion API key
- Email API credentials
- LinkedIn API credentials

### Database Schema

The database schema is automatically created when you start Docker. See `scripts/init-db.sql` for details.

**Main tables:**
- `companies` - Company information
- `contacts` - Contact details
- `deals` - Deal pipeline
- `engagements` - Interaction history
- `emails` - Email communications
- `job_postings` - Job posting data
- `insights` - AI-generated insights
- `recommendations` - AI recommendations
- `patterns` - Detected patterns

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📊 Monitoring

### Health Checks

- **Health endpoint**: `GET /health` - Basic health check
- **Ready endpoint**: `GET /ready` - Checks database and Redis connectivity

### Logs

Logs are written to:
- Console (formatted for development)
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only

### Docker Services

Access service UIs:
- **RabbitMQ Management**: http://localhost:15672 (guest/guest)
- **PgAdmin**: http://localhost:5050 (admin@gtmbot.com/admin)

## 🚢 Deployment

### Docker Production Build

```bash
# Build production image
docker build -t gtm-bot:latest .

# Run production container
docker run -d \
  --name gtm-bot \
  -p 3000:3000 \
  --env-file .env \
  gtm-bot:latest
```

### Kubernetes Deployment

See `k8s/` directory for Kubernetes manifests.

```bash
# Apply Kubernetes configs
kubectl apply -f k8s/
```

## 🔐 Security

- All API keys stored in environment variables
- Database credentials encrypted
- TLS/SSL for all external connections
- JWT tokens for internal authentication
- Rate limiting on API endpoints
- Input validation and sanitization

## 📚 Documentation

- [Architecture Documentation](docs/architecture/)
- [API Documentation](docs/api/)
- [Deployment Guide](docs/deployment/)
- [Implementation Roadmap](IMPLEMENTATION_ROADMAP.md)
- [Technical Plan](GTM_INTELLIGENCE_BOT_PLAN.md)

## 🤝 Contributing

This project was built for the IBM Hackathon. Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

MIT License - see LICENSE file for details

## 🎓 IBM Hackathon

This project showcases:
- ✅ IBM Watson Assistant for conversational AI
- ✅ IBM Watson Discovery for pattern recognition
- ✅ IBM Watson NLP for text analysis
- ✅ Model Context Protocol (MCP) for data integration
- ✅ Real-time AI-powered insights
- ✅ Slack Canvas for visual intelligence

## 🆘 Troubleshooting

### Common Issues

**1. Slack bot not responding**
- Verify Socket Mode is enabled
- Check bot token and app token in `.env`
- Ensure bot has required scopes

**2. Database connection failed**
- Verify PostgreSQL is running: `docker ps`
- Check database credentials in `.env`
- Run: `npm run docker:logs postgres`

**3. Watson API errors**
- Verify API keys are correct
- Check service URLs match your region
- Ensure Watson services are provisioned

**4. TypeScript errors**
- Run: `npm install` to install dependencies
- The errors will resolve once packages are installed

### Getting Help

- Check logs: `npm run docker:logs`
- Review documentation in `docs/`
- Open an issue on GitHub

## 📞 Contact

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ for the IBM Hackathon**

Powered by IBM Watson AI | Slack | TypeScript | PostgreSQL | Redis | Docker