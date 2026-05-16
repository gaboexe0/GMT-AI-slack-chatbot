# 📊 Workspace Scraping & Analysis Pipeline

## Overview

The GTM Intelligence Bot includes a powerful workspace scraping pipeline that collects and analyzes information from your Slack workspace to provide deal intelligence without modifying any data.

## 🎯 What It Does

The workspace collector:
- ✅ **Reads** Slack messages from channels
- ✅ **Analyzes** conversations for deal-related content
- ✅ **Extracts** deal context and patterns
- ✅ **Displays** insights via Slack commands
- ❌ **Does NOT modify** any messages or data
- ❌ **Does NOT post** unsolicited messages

## 🔍 Features

### 1. Channel Discovery
Automatically discovers and analyzes channels related to deals:
- Channels with "deal", "sales", "customer" in the name
- Public and private channels (with proper permissions)
- Excludes archived channels

### 2. Message Collection
Collects messages from relevant channels:
- Recent messages (configurable limit)
- Thread replies and conversations
- Message metadata (timestamp, user, channel)

### 3. Deal Detection
Identifies deal-related conversations using keyword analysis:
- **Deal keywords**: deal, proposal, contract, quote, pricing
- **Customer keywords**: customer, client, prospect, opportunity
- **Action keywords**: close, won, lost, negotiation, demo
- **Follow-up keywords**: meeting, call, follow-up, budget

### 4. Context Extraction
Extracts valuable context from conversations:
- Deal mentions and discussions
- Participant identification
- Activity timeline
- Channel involvement

### 5. Pattern Analysis
Analyzes workspace patterns:
- Deal conversation frequency
- Active participants
- Channel activity levels
- Communication patterns

## 🚀 Usage

### Command: `/gtm-analyze`

**Analyze entire workspace:**
```
/gtm-analyze
```

**Output:**
- Total messages analyzed
- Deal-related messages found
- Channels with deal activity
- Active users in deal conversations

**Analyze specific deal:**
```
/gtm-analyze Acme Corp Deal
```

**Output:**
- Messages mentioning the deal
- Participants in discussions
- Channels where deal is discussed
- Last activity timestamp
- Recent conversation snippets

## 📋 Required Slack Permissions

To enable workspace scraping, the bot needs these scopes:

### Bot Token Scopes
- `channels:history` - Read messages from public channels
- `channels:read` - View basic channel information
- `groups:history` - Read messages from private channels (if invited)
- `groups:read` - View private channel information
- `im:history` - Read direct messages with the bot
- `mpim:history` - Read group direct messages
- `search:read` - Search for messages across workspace
- `users:read` - Get user information

### User Token Scopes (Optional)
- `search:read` - Enhanced search capabilities

## 🔐 Privacy & Security

### Data Collection
- Only collects data from channels the bot is invited to
- Respects Slack's privacy settings
- Does not access private channels unless explicitly invited
- Does not read DMs between other users

### Data Storage
- Messages stored in local PostgreSQL database
- Encrypted at rest
- Access controlled by application
- Can be deleted on request

### Data Usage
- Used only for deal intelligence and insights
- Not shared with third parties
- Not used for training external AI models
- Processed locally with IBM Watson

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Slack Workspace                       │
│  (Channels, Messages, Users, Threads)                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Slack API
                     │
┌────────────────────▼────────────────────────────────────┐
│              WorkspaceCollector                          │
│  • collectChannels()                                     │
│  • collectChannelMessages()                              │
│  • searchDealMessages()                                  │
│  • extractDealsFromMessages()                            │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Store & Analyze
                     │
┌────────────────────▼────────────────────────────────────┐
│                  PostgreSQL                              │
│  • slack_messages table                                  │
│  • deals table (linked)                                  │
│  • insights table                                        │
└──────────────────────────────────────────────────────────┘
```

## 📊 Data Flow

### 1. Collection Phase
```typescript
// Discover channels
const channels = await collector.collectChannels();

// Collect messages from each channel
for (const channel of channels) {
  const messages = await collector.collectChannelMessages(channel.id);
  await collector.storeMessages(messages, channel.id);
}
```

### 2. Analysis Phase
```typescript
// Extract deal-related messages
const dealMessages = await collector.extractDealsFromMessages(messages);

// Analyze patterns
const analysis = await collector.analyzeWorkspaceForDeals();
```

### 3. Display Phase
```typescript
// Get deal context
const context = await collector.getDealContext('Acme Corp');

// Display in Slack
await respond({
  text: `Found ${context.messages.length} messages about Acme Corp`,
  blocks: [/* formatted results */]
});
```

## 🔧 Configuration

### Environment Variables

```bash
# Slack API Configuration
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_APP_TOKEN=xapp-your-app-token

# Collection Settings
WORKSPACE_SCAN_INTERVAL=3600000  # 1 hour in ms
MESSAGE_COLLECTION_LIMIT=100     # Messages per channel
DEAL_KEYWORD_THRESHOLD=2         # Min keywords to flag as deal
```

### Customization

**Add custom deal keywords:**
```typescript
// src/slack/collectors/workspace-collector.ts
const dealKeywords = [
  'deal', 'proposal', 'contract',
  // Add your custom keywords
  'partnership', 'agreement', 'rfp'
];
```

**Adjust collection frequency:**
```typescript
// Modify monitoring interval
setInterval(async () => {
  // Collection logic
}, 60000); // Check every minute
```

## 📈 Performance

### Optimization Strategies

1. **Rate Limiting**
   - Respects Slack API rate limits
   - Implements exponential backoff
   - Queues requests during high load

2. **Caching**
   - Caches channel lists (1 hour)
   - Caches user info (24 hours)
   - Stores messages in database

3. **Incremental Updates**
   - Only fetches new messages
   - Uses message timestamps for pagination
   - Avoids re-processing old data

4. **Selective Scanning**
   - Focuses on deal-related channels
   - Skips archived channels
   - Prioritizes active channels

## 🧪 Testing

### Test Workspace Collection

```bash
# Start the bot
npm run dev

# In Slack, run:
/gtm-analyze

# Should return workspace analysis
```

### Test Deal Search

```bash
# In Slack, run:
/gtm-analyze [deal-name]

# Should return deal-specific context
```

### Verify Data Storage

```bash
# Connect to database
docker exec -it gtm-bot-postgres psql -U admin -d gtm_bot

# Check stored messages
SELECT COUNT(*) FROM slack_messages;
SELECT * FROM slack_messages LIMIT 5;
```

## 🚨 Troubleshooting

### Bot can't read messages

**Problem**: Bot returns 0 messages
**Solution**: 
1. Invite bot to channels: `/invite @GTM Intelligence Bot`
2. Verify bot has `channels:history` scope
3. Check bot is not restricted by workspace admins

### Missing private channel data

**Problem**: Private channels not showing up
**Solution**:
1. Bot must be explicitly invited to private channels
2. Add `groups:history` scope
3. Reinstall bot after adding scopes

### Rate limit errors

**Problem**: "rate_limited" errors in logs
**Solution**:
1. Reduce `MESSAGE_COLLECTION_LIMIT`
2. Increase `WORKSPACE_SCAN_INTERVAL`
3. Implement request queuing

### Search not working

**Problem**: `/gtm-analyze [deal]` returns no results
**Solution**:
1. Verify `search:read` scope is enabled
2. Check deal name spelling
3. Ensure messages exist in workspace

## 📚 API Reference

### WorkspaceCollector Class

```typescript
class WorkspaceCollector {
  // Collect all channels
  async collectChannels(): Promise<ChannelInfo[]>
  
  // Collect messages from a channel
  async collectChannelMessages(channelId: string, limit?: number): Promise<SlackMessage[]>
  
  // Collect thread replies
  async collectThreadReplies(channelId: string, threadTs: string): Promise<SlackMessage[]>
  
  // Search for messages
  async searchDealMessages(query: string): Promise<SlackMessage[]>
  
  // Extract deal information
  async extractDealsFromMessages(messages: SlackMessage[]): Promise<any[]>
  
  // Store messages in database
  async storeMessages(messages: SlackMessage[], channelId: string): Promise<void>
  
  // Analyze workspace
  async analyzeWorkspaceForDeals(): Promise<WorkspaceAnalysis>
  
  // Get deal context
  async getDealContext(dealName: string): Promise<DealContext>
  
  // Monitor for new mentions
  async monitorForDealMentions(callback: Function): Promise<void>
}
```

## 🎯 Use Cases

### 1. Deal Discovery
Automatically discover deals being discussed in Slack:
```
/gtm-analyze
```

### 2. Deal Context
Get full context of a specific deal:
```
/gtm-analyze Acme Corp
```

### 3. Activity Monitoring
Track which deals are being actively discussed

### 4. Participant Identification
Identify who's involved in deal conversations

### 5. Channel Analysis
Understand which channels have deal activity

## 🔄 Integration with Other Features

### With CRM
- Match Slack conversations to CRM deals
- Enrich CRM data with Slack context
- Sync activity between systems

### With Watson AI
- Analyze sentiment in deal conversations
- Extract key topics and themes
- Generate insights from patterns

### With Slack Canvas
- Display deal timeline from messages
- Show participant network
- Visualize conversation flow

## 📝 Best Practices

1. **Invite bot to relevant channels**
   - Add to #sales, #deals, #customers
   - Include in deal-specific channels
   - Add to team channels

2. **Use consistent naming**
   - Name deals consistently in messages
   - Use hashtags for deals: #acme-deal
   - Tag deals in channel topics

3. **Regular analysis**
   - Run `/gtm-analyze` weekly
   - Review workspace patterns
   - Update deal information

4. **Privacy awareness**
   - Don't discuss sensitive info in public channels
   - Use private channels for confidential deals
   - Review bot permissions regularly

## 🚀 Future Enhancements

- [ ] Real-time message streaming
- [ ] Sentiment analysis on conversations
- [ ] Automatic deal stage detection
- [ ] Integration with email threads
- [ ] Custom keyword configuration UI
- [ ] Advanced search filters
- [ ] Export conversation summaries
- [ ] Deal timeline visualization

---

**The workspace scraping pipeline provides powerful deal intelligence by analyzing your existing Slack conversations, all without modifying any data!** 🎉