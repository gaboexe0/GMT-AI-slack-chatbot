# 🚀 Quick Start Guide - GTM Intelligence Bot

Get your GTM Intelligence Bot up and running in 15 minutes!

## ⚡ Prerequisites Checklist

Before you begin, make sure you have:

- [ ] Node.js 18+ installed ([Download](https://nodejs.org/))
- [ ] Docker Desktop installed ([Download](https://www.docker.com/))
- [ ] Slack workspace with admin access
- [ ] IBM Cloud account ([Sign up](https://cloud.ibm.com/))
- [ ] Git installed

## 📝 Step-by-Step Setup

### Step 1: Clone and Install (2 minutes)

```bash
# Clone the repository
git clone <your-repo-url>
cd gtm-intelligence-bot

# Run setup script (Linux/Mac)
chmod +x scripts/setup.sh
./scripts/setup.sh

# Or manually (Windows/All platforms)
npm install
cp .env.example .env
```

### Step 2: Create Slack App (5 minutes)

1. **Go to Slack API**: https://api.slack.com/apps
2. **Create New App** → "From scratch"
   - App Name: `GTM Intelligence Bot`
   - Workspace: Select your workspace
3. **Enable Socket Mode**:
   - Go to Settings → Socket Mode
   - Toggle ON
   - Generate App-Level Token with `connections:write` scope
   - Copy token (starts with `xapp-`) → Save for `.env`
4. **Add Bot Scopes**:
   - Go to OAuth & Permissions → Scopes
   - Add these Bot Token Scopes:
     - `app_mentions:read`
     - `chat:write`
     - `commands`
     - `im:history`
     - `channels:history`
5. **Create Slash Commands**:
   - Go to Slash Commands → Create New Command
   - Add these commands (Request URL can be anything for Socket Mode):
     - `/gtm-status` - "Get deal status and insights"
     - `/gtm-insights` - "Get company intelligence"
     - `/gtm-sync` - "Sync data from all sources"
     - `/gtm-help` - "Show help message"
6. **Install App**:
   - Go to Install App
   - Click "Install to Workspace"
   - Authorize the app
   - Copy Bot User OAuth Token (starts with `xoxb-`) → Save for `.env`

### Step 3: Set Up IBM Watson (5 minutes)

1. **Go to IBM Cloud**: https://cloud.ibm.com/
2. **Create Watson Assistant**:
   - Search for "Watson Assistant"
   - Click "Create"
   - Choose Lite/Plus plan
   - Copy API Key and URL → Save for `.env`
3. **Create Watson Discovery** (Optional for MVP):
   - Search for "Watson Discovery"
   - Click "Create"
   - Copy API Key and URL → Save for `.env`
4. **Create Watson NLU** (Optional for MVP):
   - Search for "Natural Language Understanding"
   - Click "Create"
   - Copy API Key and URL → Save for `.env`

### Step 4: Configure Environment (2 minutes)

Edit `.env` file with your credentials:

```bash
# Required - Slack
SLACK_BOT_TOKEN=xoxb-your-bot-token-here
SLACK_APP_TOKEN=xapp-your-app-token-here

# Required - IBM Watson
WATSON_ASSISTANT_API_KEY=your-api-key
WATSON_ASSISTANT_URL=https://api.us-south.assistant.watson.cloud.ibm.com
WATSON_ASSISTANT_ID=your-assistant-id

# Optional - Watson Discovery (can add later)
# WATSON_DISCOVERY_API_KEY=your-api-key
# WATSON_DISCOVERY_URL=https://api.us-south.discovery.watson.cloud.ibm.com

# Optional - Watson NLU (can add later)
# WATSON_NLP_API_KEY=your-api-key
# WATSON_NLP_URL=https://api.us-south.natural-language-understanding.watson.cloud.ibm.com

# Database (default values work with Docker)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gtm_bot
DB_USER=admin
DB_PASSWORD=gtm_secure_password_2024
```

### Step 5: Start the Bot (1 minute)

```bash
# Start Docker services (PostgreSQL, Redis, RabbitMQ)
npm run docker:up

# Wait 10 seconds for services to start, then run the bot
npm run dev
```

You should see:
```
✅ Database connected successfully
✅ Redis connected successfully
✅ Slack bot started successfully
⚡️ Express server listening on port 3000
🚀 GTM Intelligence Bot is ready!
```

### Step 6: Test in Slack (1 minute)

1. Open Slack
2. Find your bot in Apps
3. Send a message or use commands:
   - `/gtm-help` - See available commands
   - `/gtm-status Acme Deal` - Test deal status
   - `/gtm-insights Acme Corp` - Test company insights
   - `/gtm-sync` - Test data sync

## ✅ Verification Checklist

- [ ] Bot responds to `/gtm-help`
- [ ] Bot responds to mentions
- [ ] Health check works: http://localhost:3000/health
- [ ] Ready check works: http://localhost:3000/ready
- [ ] Docker services running: `docker ps`
- [ ] Logs showing no errors: `npm run docker:logs`

## 🎯 What's Working Now

After this quick start, you have:

✅ **Slack Bot**: Responding to commands and mentions
✅ **Database**: PostgreSQL with schema initialized
✅ **Cache**: Redis for fast data access
✅ **Message Queue**: RabbitMQ for background jobs
✅ **Health Checks**: Monitoring endpoints
✅ **Logging**: Winston logger with file output

## 🚧 What's Next

To complete the full system, you'll need to:

1. **Add Watson Integration** (Week 5 in roadmap)
   - Configure Watson Assistant dialogs
   - Set up Watson Discovery collections
   - Integrate Watson NLP

2. **Build MCP Servers** (Weeks 3-4 in roadmap)
   - CRM integration (Salesforce/HubSpot)
   - Notion integration
   - Email integration
   - LinkedIn integration
   - Job portal scraping

3. **Implement Intelligence Engine** (Week 6 in roadmap)
   - Pattern recognition
   - Deal scoring algorithm
   - Recommendation engine

4. **Create Slack Canvas** (Weeks 9-10 in roadmap)
   - Deal overview canvas
   - Company insights canvas
   - Pipeline analytics canvas

See [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md) for the complete 14-week plan.

## 🐛 Troubleshooting

### Bot not responding in Slack

**Problem**: Bot doesn't respond to commands
**Solution**:
1. Check Socket Mode is enabled in Slack app settings
2. Verify tokens in `.env` are correct
3. Restart the bot: `npm run dev`
4. Check logs for errors

### Database connection failed

**Problem**: "Database not connected" error
**Solution**:
1. Ensure Docker is running: `docker ps`
2. Check PostgreSQL is healthy: `docker-compose logs postgres`
3. Verify DB credentials in `.env`
4. Restart Docker: `npm run docker:down && npm run docker:up`

### TypeScript errors

**Problem**: "Cannot find module" errors
**Solution**:
1. Install dependencies: `npm install`
2. The errors will resolve once packages are installed
3. Restart VS Code if needed

### Port already in use

**Problem**: "Port 3000 is already in use"
**Solution**:
1. Change PORT in `.env` to another port (e.g., 3001)
2. Or stop the process using port 3000
3. Restart the bot

## 📚 Additional Resources

- **Full Documentation**: [README.md](README.md)
- **Architecture Details**: [GTM_INTELLIGENCE_BOT_PLAN.md](GTM_INTELLIGENCE_BOT_PLAN.md)
- **Implementation Roadmap**: [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md)
- **Slack API Docs**: https://api.slack.com/
- **IBM Watson Docs**: https://cloud.ibm.com/docs

## 🆘 Need Help?

1. Check the logs: `npm run docker:logs`
2. Review the README: [README.md](README.md)
3. Check troubleshooting section above
4. Open an issue on GitHub

## 🎉 Success!

If you see the bot responding in Slack, congratulations! You've successfully set up the GTM Intelligence Bot foundation.

Now you can:
- Start implementing Watson AI integration
- Build MCP servers for data sources
- Develop the intelligence engine
- Create Slack Canvas dashboards

Follow the [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md) for the complete development plan.

---

**Happy Hacking! 🚀**