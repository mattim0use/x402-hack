import axios from 'axios';
import { query } from '../db';
import { BONFIRES } from '../config/constants';

interface StackMessage {
  text: string;
  userId: string;
  chatId: string;
  timestamp: string;
  messageId?: string;
  metadata?: any;
}

let lastExportTime = new Date();

export const startBonfiresExporter = () => {
  console.log('🤖 Bonfires exporter started');
  console.log('📊 Only exporting: votes, surveys, project analytics (not raw token stream)');

  // Export data every 60 seconds
  setInterval(async () => {
    await exportToBonfires();
  }, BONFIRES.EXPORT_INTERVAL);
};

const exportToBonfires = async () => {
  try {
    const now = new Date();
    
    // Gather data from the last export interval
    const [activities, votes, responses, projects, sessions] = await Promise.all([
      getRecentActivities(),
      getRecentVotes(),
      getRecentSurveyResponses(),
      getRecentProjectViews(),
      getSessionStats(),
    ]);

    const allEvents = [];
    let messageCount = 0;

    // Convert activities to stack messages
    for (const activity of activities) {
      const message: StackMessage = {
        text: `User activity: ${activity.type} - ${JSON.stringify(activity.metadata || {})}`,
        userId: activity.user_wallet,
        chatId: 'boredfi-activities',
        timestamp: activity.timestamp,
        messageId: `activity-${activity.activity_id}`,
        metadata: {
          type: 'activity',
          activityType: activity.type,
          duration: activity.duration,
          earnings: activity.earnings,
          source: 'boredfi',
        }
      };
      allEvents.push(sendToStack(message));
      messageCount++;
    }

    // Convert votes to stack messages (ONLY send votes, not raw token data)
    // This is valuable sentiment data worth storing
    for (const vote of votes) {
      const message: StackMessage = {
        text: `User sentiment: ${vote.sentiment} on ${vote.token_name} (${vote.token_address}). Total votes: ${vote.vote_count}`,
        userId: vote.user_wallet,
        chatId: 'boredfi-sentiment',
        timestamp: vote.timestamp,
        messageId: `vote-${vote.vote_id}`,
        metadata: {
          type: 'sentiment_vote',
          tokenAddress: vote.token_address,
          tokenName: vote.token_name,
          sentiment: vote.sentiment,
          voteCount: vote.vote_count,
          source: 'boredfi',
          dataQuality: 'high', // Real user sentiment
        }
      };
      allEvents.push(sendToStack(message));
      messageCount++;
    }

    // Convert survey responses to stack messages
    for (const response of responses) {
      const message: StackMessage = {
        text: `Completed survey: ${response.survey} for ${response.project} (${response.ticker})`,
        userId: response.user_wallet,
        chatId: 'boredfi-surveys',
        timestamp: response.timestamp,
        messageId: `survey-${response.response_id}`,
        metadata: {
          type: 'survey_response',
          survey: response.survey,
          project: response.project,
          ticker: response.ticker,
          responses: response.responses,
          reward: response.reward,
          source: 'boredfi',
        }
      };
      allEvents.push(sendToStack(message));
      messageCount++;
    }

    // Convert project views to stack messages (aggregate)
    for (const project of projects) {
      const message: StackMessage = {
        text: `Project ${project.name} (${project.ticker}) received ${project.total_views} views from ${project.unique_viewers} users`,
        userId: 'system',
        chatId: 'boredfi-analytics',
        timestamp: now.toISOString(),
        messageId: `project-stats-${project.project_id}-${now.getTime()}`,
        metadata: {
          type: 'project_analytics',
          projectId: project.project_id,
          name: project.name,
          ticker: project.ticker,
          tokenAddress: project.token_address,
          uniqueViewers: project.unique_viewers,
          totalViews: project.total_views,
          avgDuration: project.avg_duration,
          totalRewards: project.total_rewards,
          source: 'boredfi',
        }
      };
      allEvents.push(sendToStack(message));
      messageCount++;
    }

    // Session stats as a summary message
    if (sessions.active_users > 0) {
      const message: StackMessage = {
        text: `Session stats: ${sessions.active_users} active users, ${sessions.total_sessions} sessions, $${sessions.total_paid} paid out`,
        userId: 'system',
        chatId: 'boredfi-analytics',
        timestamp: now.toISOString(),
        messageId: `session-stats-${now.getTime()}`,
        metadata: {
          type: 'session_stats',
          activeUsers: sessions.active_users,
          totalSessions: sessions.total_sessions,
          totalPaid: sessions.total_paid,
          avgSessionMinutes: sessions.avg_session_minutes,
          source: 'boredfi',
        }
      };
      allEvents.push(sendToStack(message));
      messageCount++;
    }

    // Wait for all messages to be sent
    await Promise.allSettled(allEvents);

    lastExportTime = now;
    if (messageCount > 0) {
      console.log(`📤 Exported ${messageCount} meaningful events to Bonfires Stack`);
      console.log(`   - ${votes.length} votes, ${responses.length} surveys, ${projects.length} project stats`);
    } else {
      console.log(`📭 No new events to export to Bonfires`);
    }
  } catch (error) {
    console.error('Error exporting to Bonfires:', error);
  }
};

const getRecentActivities = async () => {
  const result = await query(`
    SELECT 
      a.id,
      u.wallet_address as user_wallet,
      a.activity_type,
      a.duration_seconds,
      a.earnings,
      a.metadata,
      a.created_at
    FROM activities a
    JOIN users u ON u.id = a.user_id
    WHERE a.created_at >= $1
    ORDER BY a.created_at DESC
  `, [lastExportTime]);

  return result.rows.map(row => ({
    activity_id: row.id,
    user_wallet: row.user_wallet,
    type: row.activity_type,
    duration: row.duration_seconds,
    earnings: parseFloat(row.earnings),
    metadata: row.metadata,
    timestamp: row.created_at,
  }));
};

const getRecentVotes = async () => {
  const result = await query(`
    SELECT 
      v.id,
      u.wallet_address as user_wallet,
      v.token_address,
      v.token_name,
      v.vote,
      v.reward_paid,
      v.voted_at,
      COUNT(*) OVER (PARTITION BY v.token_address, v.vote) as vote_count
    FROM sentiment_votes v
    JOIN users u ON u.id = v.user_id
    WHERE v.voted_at >= $1
    ORDER BY v.voted_at DESC
  `, [lastExportTime]);

  return result.rows.map(row => ({
    vote_id: row.id,
    user_wallet: row.user_wallet,
    token_address: row.token_address,
    token_name: row.token_name,
    sentiment: row.vote,
    vote_count: parseInt(row.vote_count),
    timestamp: row.voted_at,
  }));
};

const getRecentSurveyResponses = async () => {
  const result = await query(`
    SELECT 
      sr.id,
      u.wallet_address as user_wallet,
      s.title as survey_title,
      p.name as project_name,
      p.ticker,
      sr.responses,
      sr.reward_paid,
      sr.completed_at
    FROM survey_responses sr
    JOIN users u ON u.id = sr.user_id
    JOIN surveys s ON s.id = sr.survey_id
    JOIN projects p ON p.id = s.project_id
    WHERE sr.completed_at >= $1
    ORDER BY sr.completed_at DESC
  `, [lastExportTime]);

  return result.rows.map(row => ({
    response_id: row.id,
    user_wallet: row.user_wallet,
    survey: row.survey_title,
    project: row.project_name,
    ticker: row.ticker,
    responses: row.responses,
    reward: parseFloat(row.reward_paid),
    timestamp: row.completed_at,
  }));
};

const getRecentProjectViews = async () => {
  const result = await query(`
    SELECT 
      p.id,
      p.name,
      p.ticker,
      p.token_address,
      COUNT(DISTINCT a.user_id) as unique_viewers,
      COUNT(*) as total_views,
      AVG(a.duration_seconds) as avg_view_duration,
      SUM(a.earnings) as total_rewards_paid
    FROM projects p
    LEFT JOIN activities a ON a.project_id = p.id AND a.created_at >= $1
    WHERE p.status = 'active'
    GROUP BY p.id, p.name, p.ticker, p.token_address
    HAVING COUNT(*) > 0
  `, [lastExportTime]);

  return result.rows.map(row => ({
    project_id: row.id,
    name: row.name,
    ticker: row.ticker,
    token_address: row.token_address,
    unique_viewers: parseInt(row.unique_viewers),
    total_views: parseInt(row.total_views),
    avg_duration: parseFloat(row.avg_view_duration),
    total_rewards: parseFloat(row.total_rewards_paid),
  }));
};

const getSessionStats = async () => {
  const result = await query(`
    SELECT 
      COUNT(DISTINCT user_id) as active_users,
      COUNT(*) as total_sessions,
      SUM(total_earnings) as total_paid,
      AVG(EXTRACT(EPOCH FROM (end_time - start_time))) as avg_session_duration
    FROM sessions
    WHERE start_time >= $1
  `, [lastExportTime]);

  const row = result.rows[0];
  return {
    active_users: parseInt(row.active_users) || 0,
    total_sessions: parseInt(row.total_sessions) || 0,
    total_paid: parseFloat(row.total_paid) || 0,
    avg_session_minutes: parseFloat(row.avg_session_duration) / 60 || 0,
  };
};

const sendToStack = async (message: StackMessage) => {
  try {
    const agentId = BONFIRES.AGENT_ID;
    const apiBase = BONFIRES.API_URL || 'https://tnt-v2-staging.api.bot.fun';
    const url = `${apiBase}/agents/${encodeURIComponent(agentId)}/stack/add`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const apiKey = process.env.BONFIRES_API_KEY;
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
      headers['x-api-key'] = apiKey;
    }

    const body = {
      message: {
        text: message.text,
        userId: message.userId,
        chatId: message.chatId,
        timestamp: message.timestamp,
        messageId: message.messageId,
        ...message.metadata,
      }
    };

    console.log('[TNT] stack/add', { url, chatId: message.chatId, userId: message.userId });

    const response = await axios.post(url, body, { headers, timeout: 10000 });

    console.log('[TNT] stack/add result', { 
      status: response.status, 
      data: JSON.stringify(response.data).slice(0, 200) 
    });

    // Auto-process if enabled
    if (process.env.BONFIRES_STACK_PROCESS === 'true') {
      await processStack(agentId, apiBase, headers);
    }

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('[TNT] stack/add error:', error.response?.data || error.message);
    } else {
      console.error('[TNT] stack/add error:', error);
    }
    throw error;
  }
};

const processStack = async (agentId: string, apiBase: string, headers: Record<string, string>) => {
  try {
    const url = `${apiBase}/agents/${encodeURIComponent(agentId)}/stack/process`;
    console.log('[TNT] stack/process', { url });
    
    const response = await axios.post(url, {}, { headers, timeout: 10000 });
    
    console.log('[TNT] stack/process result', { 
      status: response.status,
      data: JSON.stringify(response.data).slice(0, 200)
    });
  } catch (error) {
    console.error('[TNT] stack/process error:', error);
  }
};

// Manual export function for testing
export const manualExport = async () => {
  console.log('🔄 Manual Bonfires export triggered');
  await exportToBonfires();
};

