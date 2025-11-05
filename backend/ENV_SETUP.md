# Bonfires Configuration

Add these to your `backend/.env`:

```bash
# Bonfires/TNT Stack API
BONFIRES_AGENT_ID=68efb45405d54e26fee20023
BONFIRES_API_URL=https://tnt-v2-staging.api.bot.fun
BONFIRES_API_KEY=your_api_key_here

# Stack processing (set to 'true' for auto-processing)
BONFIRES_STACK_PROCESS=true
```

## What Changed:

✅ **Fixed endpoint:** Now using `/agents/{agent_id}/stack/add` instead of `/ingest`

✅ **Stack API format:** Messages sent with proper structure:
```json
{
  "message": {
    "text": "User activity description",
    "userId": "wallet_address",
    "chatId": "boredfi-activities",
    "timestamp": "2025-11-04T...",
    "messageId": "activity-123",
    "metadata": { ... }
  }
}
```

✅ **Multiple chat channels:**
- `boredfi-activities` - user browsing, clicks
- `boredfi-votes` - sentiment votes  
- `boredfi-surveys` - survey responses
- `boredfi-analytics` - aggregate stats

✅ **Auto-process option:** Set `BONFIRES_STACK_PROCESS=true` to automatically call `/stack/process` after each add

## Testing:

Once backend restarts, you should see logs like:
```
[TNT] stack/add { url: 'https://tnt-v2-staging.api.bot.fun/agents/...', chatId: 'boredfi-activities', userId: '...' }
[TNT] stack/add result { status: 200, data: '...' }
```

Every 60 seconds, all user actions will be sent to Bonfires Stack!

