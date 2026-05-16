# 🚀 Start Your GTM Intelligence Bot

## Quick Start (3 Steps)

### Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages and resolve TypeScript errors.

### Step 2: Start Docker Services

```bash
npm run docker:up
```

This starts:
- PostgreSQL (database)
- Redis (cache)
- RabbitMQ (message queue)

Wait about 10 seconds for services to initialize.

### Step 3: Start the Bot

```bash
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

## ✅ Verify It's Working

### 1. Check Health
Open browser: http://localhost:3000/health

Should return:
```json
{
  "status": "healthy",
  "timestamp": "2026-05-15T...",
  "uptime": 5.123,
  "environment": "development"
}
```

### 2. Test in Slack

Go to Slack and try:

```
/gtm-help
```

Should show available commands.

```
/gtm-status Test Deal
```

Should show deal status (with placeholder data for now).

```
/gtm-analyze
```

Should analyze your workspace for deal-related conversations.

## 🎯 Your Current Configuration

Based on your `.env` file, you have:

✅ **Slack Bot Token**: Configured
✅ **Slack App Token**: Configured  
✅ **Watson Assistant API Key**: Configured
✅ **Database**: Will use Docker PostgreSQL
✅ **Redis**: Will use Docker Redis

## 📋 Available Commands

Once the bot is running, you can use these commands in Slack:

- `/gtm-help` - Show help message
- `/gtm-status [deal-name]` - Get deal status
- `/gtm-insights [company]` - Get company intelligence
- `/gtm-analyze [deal-name]` - Analyze workspace conversations
- `/gtm-sync` - Sync data from all sources

## 🔧 Troubleshooting

### "Cannot find module" errors

**Problem**: TypeScript errors about missing modules

**Solution**: Run `npm install` first

```bash
npm install
```

### Docker services not starting

**Problem**: `npm run docker:up` fails

**Solution**: Make sure Docker Desktop is running

```bash
# Check Docker is running
docker --version

# If not running, start Docker Desktop
# Then try again:
npm run docker:up
```

### Port 3000 already in use

**Problem**: "Port 3000 is already in use"

**Solution**: Change port in `.env`

```bash
# Edit .env file
PORT=3001

# Then restart
npm run dev
```

### Bot not responding in Slack

**Problem**: Commands don't work

**Solution**: Check these:

1. **Socket Mode enabled?**
   - Go to https://api.slack.com/apps
   - Select your app
   - Settings → Socket Mode → Should be ON

2. **Bot installed to workspace?**
   - OAuth & Permissions → Install App
   - Click "Reinstall to Workspace"

3. **Correct tokens in .env?**
   - Bot Token starts with `xoxb-`
   - App Token starts with `xapp-`

4. **Bot invited to channels?**
   ```
   /invite @GTM Intelligence Bot
   ```

### Database connection failed

**Problem**: "Database not connected" error

**Solution**: 

```bash
# Check if PostgreSQL is running
docker ps

# Should see gtm-bot-postgres
# If not, start it:
npm run docker:up

# Check logs
npm run docker:logs postgres
```

## 🎨 What Works Now

After starting the bot, these features are ready:

✅ **Basic Slack Bot**
- Responds to commands
- Handles mentions
- Shows help messages

✅ **Workspace Analysis**
- Scans channels for deal conversations
- Extracts deal context
- Shows conversation insights

✅ **Database Storage**
- Stores Slack messages
- Tracks deals and contacts
- Saves analysis results

✅ **Health Monitoring**
- Health check endpoint
- Ready check endpoint
- Logging system

## 🚧 What's Next

To add more features:

### 1. Add Watson AI Analysis
Integrate Watson NLP to analyze sentiment and extract insights from conversations.

### 2. Connect to CRM
Set up MCP servers to sync with Salesforce/HubSpot.

### 3. Add Notion Integration
Connect to Notion wikis for additional context.

### 4. Build Slack Canvas
Create visual dashboards for deal intelligence.

See **IMPLEMENTATION_ROADMAP.md** for the complete plan.

## 📊 Monitor Your Bot

### View Logs
```bash
# Application logs
npm run docker:logs app

# Database logs
npm run docker:logs postgres

# All services
npm run docker:logs
```

### Access Database
```bash
# Using psql
docker exec -it gtm-bot-postgres psql -U admin -d gtm_bot

# Check tables
\dt

# View messages
SELECT * FROM slack_messages LIMIT 5;
```

### Access PgAdmin (Database UI)
Open browser: http://localhost:5050

Login:
- Email: admin@gtmbot.com
- Password: admin

## 🛑 Stop the Bot

### Stop Application
```bash
# Press Ctrl+C in the terminal running npm run dev
```

### Stop Docker Services
```bash
npm run docker:down
```

### Stop Everything
```bash
# Stop app (Ctrl+C)
# Then stop Docker
npm run docker:down
```

## 📝 Environment Variables

Your `.env` file should have:

```bash
# Required
SLACK_BOT_TOKEN=xoxb-your-token
SLACK_APP_TOKEN=xapp-your-token

# Database (defaults work with Docker)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gtm_bot
DB_USER=admin
DB_PASSWORD=your-secure-password

# Optional Watson AI
WATSON_ASSISTANT_API_KEY=your-key (you have this)
WATSON_NLP_API_KEY=your-key (optional)
WATSON_DISCOVERY_API_KEY=your-key (optional)
```

## 🎉 Success Checklist

- [ ] `npm install` completed
- [ ] Docker services running (`docker ps`)
- [ ] Bot started (`npm run dev`)
- [ ] Health check works (http://localhost:3000/health)
- [ ] `/gtm-help` works in Slack
- [ ] `/gtm-analyze` scans workspace
- [ ] No errors in logs

## 🆘 Need Help?

1. Check logs: `npm run docker:logs`
2. Review this guide
3. Check **QUICKSTART.md** for detailed setup
4. Check **WORKSPACE_SCRAPING.md** for workspace features
5. Check **README.md** for full documentation

---

**Ready to start? Run these 3 commands:**

```bash
npm install
npm run docker:up
npm run dev
```

**Then test in Slack: `/gtm-help`** 🚀