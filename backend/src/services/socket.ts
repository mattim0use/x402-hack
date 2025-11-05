import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../db';
import { setUserActivity, getUserActivity } from '../db/redis';
import { PAYMENT_RATES, RATE_LIMITS } from '../config/constants';

interface UserSession {
  userId: string;
  walletAddress: string;
  sessionToken: string;
  startTime: number;
  earnings: number;
}

const activeSessions = new Map<string, UserSession>();

export const initializeSocketHandlers = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    // User connects wallet and starts session
    socket.on('start_session', async (data: { walletAddress: string }) => {
      try {
        const { walletAddress } = data;

        // Get or create user
        let userResult = await query(
          'SELECT id FROM users WHERE wallet_address = $1',
          [walletAddress]
        );

        let userId;
        if (userResult.rows.length === 0) {
          const newUser = await query(
            'INSERT INTO users (wallet_address) VALUES ($1) RETURNING id',
            [walletAddress]
          );
          userId = newUser.rows[0].id;
        } else {
          userId = userResult.rows[0].id;
        }

        // Create session
        const sessionToken = uuidv4();
        const sessionResult = await query(
          `INSERT INTO sessions (user_id, session_token, start_time, is_active) 
           VALUES ($1, $2, NOW(), true) RETURNING id`,
          [userId, sessionToken]
        );

        const session: UserSession = {
          userId,
          walletAddress,
          sessionToken,
          startTime: Date.now(),
          earnings: 0,
        };

        activeSessions.set(socket.id, session);
        await setUserActivity(sessionToken, userId, 0);

        socket.emit('session_started', {
          sessionToken,
          userId,
          sessionId: sessionResult.rows[0].id,
        });

        console.log(`Session started for ${walletAddress}`);
      } catch (error) {
        console.error('Error starting session:', error);
        socket.emit('error', { message: 'Failed to start session' });
      }
    });

    // Heartbeat - user is actively browsing
    socket.on('heartbeat', async (data: { sessionToken: string; activity: string; isActive: boolean }) => {
      try {
        const session = activeSessions.get(socket.id);
        if (!session) {
          socket.emit('error', { message: 'No active session' });
          return;
        }

        // Only increment earnings if user is actively interacting
        let earningsIncrement = 0;
        if (data.isActive) {
          earningsIncrement = PAYMENT_RATES.BROWSING_PER_SECOND;
          session.earnings += earningsIncrement;

          // Update Redis
          await setUserActivity(session.sessionToken, session.userId, session.earnings);

          // Log activity
          await query(
            `INSERT INTO activities (user_id, activity_type, duration_seconds, earnings) 
             VALUES ($1, $2, 1, $3)`,
            [session.userId, data.activity || 'browse', earningsIncrement]
          );
        }

        // Send updated earnings (even if 0, to keep connection alive)
        socket.emit('earnings_update', {
          totalEarnings: session.earnings,
          lastIncrement: earningsIncrement,
        });
      } catch (error) {
        console.error('Error processing heartbeat:', error);
      }
    });

    // User views a project
    socket.on('view_project', async (data: { sessionToken: string; projectId: string }) => {
      try {
        const session = activeSessions.get(socket.id);
        if (!session) return;

        // Get project reward rate
        const projectResult = await query(
          'SELECT reward_per_view, payment_token, pay_in_project_token FROM projects WHERE id = $1',
          [data.projectId]
        );

        if (projectResult.rows.length === 0) return;

        const project = projectResult.rows[0];
        const reward = parseFloat(project.reward_per_view);

        session.earnings += reward;

        // Log activity
        await query(
          `INSERT INTO activities (user_id, activity_type, project_id, earnings, metadata) 
           VALUES ($1, $2, $3, $4, $5)`,
          [
            session.userId,
            'view_project',
            data.projectId,
            reward,
            JSON.stringify({ token: project.payment_token }),
          ]
        );

        // Update project stats
        await query(
          'UPDATE projects SET total_views = total_views + 1 WHERE id = $1',
          [data.projectId]
        );

        socket.emit('earnings_update', {
          totalEarnings: session.earnings,
          lastIncrement: reward,
          tokenAddress: project.payment_token,
        });
      } catch (error) {
        console.error('Error processing project view:', error);
      }
    });

    // User disconnects
    socket.on('disconnect', async () => {
      console.log(`Client disconnected: ${socket.id}`);
      const session = activeSessions.get(socket.id);

      if (session) {
        try {
          // End session
          await query(
            `UPDATE sessions 
             SET end_time = NOW(), is_active = false, total_earnings = $1 
             WHERE session_token = $2`,
            [session.earnings, session.sessionToken]
          );

          // Update user total
          await query(
            `UPDATE users 
             SET total_earned = total_earned + $1, 
                 total_activities = total_activities + 1,
                 last_active = NOW()
             WHERE id = $2`,
            [session.earnings, session.userId]
          );

          activeSessions.delete(socket.id);
        } catch (error) {
          console.error('Error ending session:', error);
        }
      }
    });
  });

  // Cleanup inactive sessions every minute
  setInterval(async () => {
    const now = Date.now();
    const timeout = RATE_LIMITS.HEARTBEAT_TIMEOUT;

    for (const [socketId, session] of activeSessions.entries()) {
      const activity = await getUserActivity(session.sessionToken);
      if (activity && now - activity.lastUpdate > timeout) {
        console.log(`Session ${session.sessionToken} timed out`);
        // Could emit event to socket if still connected
      }
    }
  }, 60000);
};

export const getActiveSessionsCount = () => activeSessions.size;

