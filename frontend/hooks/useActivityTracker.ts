'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useSocket } from '@/components/providers/SocketProvider';

interface ActivityTrackerOptions {
  enabled?: boolean;
  activityType?: string;
  heartbeatInterval?: number;
  inactivityTimeout?: number;
}

export function useActivityTracker(options: ActivityTrackerOptions = {}) {
  const {
    enabled = true,
    activityType = 'browse',
    heartbeatInterval = 1000, // Send heartbeat every second
    inactivityTimeout = 3000, // 3 seconds of inactivity = stop earning
  } = options;

  const { socket, sessionToken } = useSocket();
  const isActive = useRef(false);
  const heartbeatTimer = useRef<NodeJS.Timeout | null>(null);
  const inactivityTimer = useRef<NodeJS.Timeout | null>(null);

  // Track user activity (mouse movement, scrolling, keyboard)
  const handleActivity = useCallback(() => {
    isActive.current = true;

    // Reset inactivity timer
    if (inactivityTimer.current) {
      clearTimeout(inactivityTimer.current);
    }

    // Set inactive after timeout
    inactivityTimer.current = setTimeout(() => {
      isActive.current = false;
    }, inactivityTimeout);
  }, [inactivityTimeout]);

  // Handle tab visibility
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      isActive.current = false;
      if (inactivityTimer.current) {
        clearTimeout(inactivityTimer.current);
      }
    } else {
      isActive.current = true;
      // Restart inactivity timer when tab becomes visible
      inactivityTimer.current = setTimeout(() => {
        isActive.current = false;
      }, inactivityTimeout);
    }
  }, [inactivityTimeout]);

  // Send heartbeat
  const sendHeartbeat = useCallback(() => {
    if (socket && sessionToken && enabled) {
      // Only earn if actively interacting
      socket.emit('heartbeat', {
        sessionToken,
        activity: activityType,
        isActive: isActive.current,
      });
    }
  }, [socket, sessionToken, activityType, enabled]);

  useEffect(() => {
    if (!enabled) return;

    // Initial activity trigger (starts the inactivity timer)
    handleActivity();

    // Add event listeners for activity detection
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('mousedown', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('scroll', handleActivity);
    window.addEventListener('touchstart', handleActivity);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Start heartbeat timer
    heartbeatTimer.current = setInterval(sendHeartbeat, heartbeatInterval);

    return () => {
      // Cleanup
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('scroll', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (heartbeatTimer.current) {
        clearInterval(heartbeatTimer.current);
      }

      if (inactivityTimer.current) {
        clearTimeout(inactivityTimer.current);
      }
    };
  }, [enabled, handleActivity, handleVisibilityChange, sendHeartbeat, heartbeatInterval]);

  return {
    isActive: isActive.current,
  };
}

