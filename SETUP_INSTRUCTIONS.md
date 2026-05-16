# 🎯 Setup Instructions for GTM Intelligence Bot

## 📋 What You Need to Do Now

You're setting up the Slack bot while I've created the project structure. Here's what you need to do:

### 1. Get Slack Credentials (You're doing this now ✅)

Follow these steps in the Slack API portal:

1. **Create Slack App**: https://api.slack.com/apps
   - Click "Create New App" → "From scratch"
   - Name: "GTM Intelligence Bot"
   - Select your workspace

2. **Enable Socket Mode**:
   - Go to Settings → Socket Mode
   - Toggle ON
   - Generate token with `connections:write` scope
   - **Copy this token** → You'll need it for `SLACK_APP_TOKEN`

3. **Add Bot Scopes**:
   - Go to OAuth & Permissions → Bot Token Scopes
   - Add these scopes:
     - `app_mentions:read`
     - `chat:write`
     - `commands`
     - `im:history`
     - `channels:history`

4. **Create Slash Commands**:
   - Go to Slash Commands
   - Create these commands (Request URL doesn't matter for Socket Mode):
     - `/gtm-status` - Description: "Get deal status and insights"
     - `/gtm-insights` - Description: "Get company intelligence"
     - `/gtm-sync` - Description: "Sync data from all sources"
     - `/gtm-help` - Description: "Show help message"

5. **Install to Workspace**:
   - Go to Install App
   - Click "Install to Workspace"
   - Authorize
   - **Copy the Bot User OAuth Token** → You'll need it for `SLACK_BOT_TOKEN`

### 2. Once You Have Slack Tokens

Copy the `.env.example` to `.env` and add your tokens:

```bash
cp .env.example .env
```

Then edit `.env` and add:
```
SLACK_BOT_TOKEN=xoxb-your-token-here
SLACK_APP_TOKEN=xapp-your-token-here
```

### 3. Install Dependencies

```bash
npm install
```

This will install all required packages and resolve the TypeScript errors you're seeing.

### 4. Start Docker Services

```bash
npm run docker:up
```

This starts:
- PostgreSQL (database)
- Redis (cache)
- RabbitMQ (message queue)
- PgAdmin (database UI)

### 5. Start the Bot

```bash
npm run dev
```

You should see:
```
✅ Database connected successfully
✅ Redis connected successfully
✅ Slack bot started successfully
🚀 GTM Intelligence Bot is ready!
```

### 6. Test in Slack

Go to Slack and try:
- `/gtm-help` - Should show help message
- `/gtm-status Test Deal` - Should show deal status
- Mention the bot: `@GTM Intelligence Bot hello`

## 🎯 What's Already Set Up

I've created the complete project structure:

### ✅ Configuration Files
- `package.json` - All dependencies defined
- `tsconfig.json` - TypeScript configuration
- `.env.example` - Environment variables template
- `docker-compose.yml` - Docker services configuration
- `Dockerfile` - Application container
- `.gitignore` - Git ignore rules

### ✅ Database
- `scripts/init-db.sql` - Complete database schema
  - Companies, contacts, deals tables
  - Engagements, emails, job postings
  - Insights, recommendations, patterns
  - Indexes and triggers

### ✅ Application Code
- `src/index.ts` - Application entry point
- `src/app.ts` - Main application class
- `src/utils/logger.ts` - Winston logger
- `src/storage/database.ts` - PostgreSQL service
- `src/storage/redis.ts` - Redis service
- `src/slack/bot.ts` - Slack bot implementation
- `src/slack/commands/` - Command handlers
  - `status.ts` - Deal status command
  - `insights.ts` - Company insights command
  - `sync.ts` - Data sync command

### ✅ Documentation
- `README.md` - Complete documentation
- `QUICKSTART.md` - Quick start guide
- `GTM_INTELLIGENCE_BOT_PLAN.md` - Technical architecture
- `IMPLEMENTATION_ROADMAP.md` - 14-week implementation plan
- `scripts/setup.sh` - Automated setup script

### ✅ Docker Services
- PostgreSQL 15 with initialized schema
- Redis 7 for caching
- RabbitMQ 3 with management UI
- PgAdmin for database management

## 🚧 What's Next (After Basic Setup Works)

Once the bot is responding in Slack, you can proceed with:

### Phase 2: MCP Integration (Weeks 3-4)
- Build CRM MCP server (Salesforce/HubSpot)
- Build Notion MCP server
- Build Email MCP server
- Build LinkedIn MCP server
- Build Job Portal MCP server

### Phase 3: Watson AI (Weeks 5-6)
- Integrate Watson Assistant
- Set up Watson Discovery
- Implement Watson NLP
- Build intelligence engine

### Phase 4: Advanced Features (Weeks 7-10)
- External data collection
- Slack Canvas dashboards
- Pattern recognition
- Recommendation engine

## 📊 Current Project Status

```
Project Structure: ✅ Complete
Configuration: ✅ Complete
Database Schema: ✅ Complete
Basic Slack Bot: ✅ Complete
Docker Environment: ✅ Complete
Documentation: ✅ Complete

Pending:
- Slack credentials (you're getting these now)
- npm install (run after getting credentials)
- Watson API keys (can add later)
- MCP servers (Phase 2)
- AI integration (Phase 3)
```

## 🔍 Verify Everything Works

After setup, check:

1. **Health endpoint**: http://localhost:3000/health
   - Should return: `{"status":"healthy"}`

2. **Ready endpoint**: http://localhost:3000/ready
   - Should return: `{"status":"ready","database":"connected","redis":"connected"}`

3. **Docker services**: `docker ps`
   - Should show: postgres, redis, rabbitmq, pgadmin

4. **Slack bot**: `/gtm-help` in Slack
   - Should show available commands

5. **Database**: http://localhost:5050 (PgAdmin)
   - Login: admin@gtmbot.com / admin
   - Should see gtm_bot database

## 🐛 Common Issues

### "Cannot find module" errors
**Solution**: Run `npm install` - this installs all dependencies

### "SLACK_BOT_TOKEN is not defined"
**Solution**: Copy `.env.example` to `.env` and add your Slack tokens

### "Database connection failed"
**Solution**: Run `npm run docker:up` to start PostgreSQL

### "Port 3000 already in use"
**Solution**: Change `PORT=3001` in `.env` or stop the other process

## 📞 Need Help?

1. Check logs: `npm run docker:logs`
2. Review QUICKSTART.md for detailed steps
3. Check README.md for full documentation
4. Review IMPLEMENTATION_ROADMAP.md for next steps

## 🎉 Ready to Start!

Once you have:
1. ✅ Slack tokens added to `.env`
2. ✅ `npm install` completed
3. ✅ Docker services running
4. ✅ Bot responding in Slack

You're ready to start building the advanced features! 🚀

Follow the IMPLEMENTATION_ROADMAP.md for the complete 14-week development plan.