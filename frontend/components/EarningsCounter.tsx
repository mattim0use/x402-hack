'use client';

import React, { useState, useEffect } from 'react';
import { useSocket } from './providers/SocketProvider';

export function EarningsCounter() {
  const { totalEarnings, connected } = useSocket();
  const [displayEarnings, setDisplayEarnings] = useState(0);
  const [isEarning, setIsEarning] = useState(false);
  const [lastEarnings, setLastEarnings] = useState(0);

  // Animate earnings counter
  useEffect(() => {
    const diff = totalEarnings - displayEarnings;
    if (Math.abs(diff) < 0.0001) {
      setDisplayEarnings(totalEarnings);
      return;
    }

    const timer = setTimeout(() => {
      setDisplayEarnings(prev => prev + diff * 0.1);
    }, 50);

    return () => clearTimeout(timer);
  }, [totalEarnings, displayEarnings]);

  // Detect if actively earning
  useEffect(() => {
    if (totalEarnings > lastEarnings) {
      setIsEarning(true);
      setLastEarnings(totalEarnings);

      // Set to false after 2 seconds of no change
      const timeout = setTimeout(() => {
        setIsEarning(false);
      }, 2000);

      return () => clearTimeout(timeout);
    }
  }, [totalEarnings, lastEarnings]);

  if (!connected) {
    return null;
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 bg-gradient-to-r from-primary to-secondary p-4 rounded-xl shadow-2xl transition-all ${isEarning ? 'animate-pulse-slow scale-105' : ''}`}>
      <div className="text-sm text-white/80 font-medium">Total Earned</div>
      <div className="text-3xl font-bold text-white">
        ${displayEarnings.toFixed(4)}
        <span className="text-sm ml-1">USDC</span>
      </div>
      <div className="text-xs text-white/60 mt-1">
        {isEarning ? (
          <span className="text-green-300">✨ Earning now...</span>
        ) : (
          <span className="text-white/40">💤 Idle</span>
        )}
      </div>
    </div>
  );
}

