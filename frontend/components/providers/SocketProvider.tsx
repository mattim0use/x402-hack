'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { io, Socket } from 'socket.io-client';

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
  sessionToken: string | null;
  totalEarnings: number;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  connected: false,
  sessionToken: null,
  totalEarnings: 0,
});

export const useSocket = () => useContext(SocketContext);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { publicKey, connected: walletConnected } = useWallet();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [totalEarnings, setTotalEarnings] = useState(0);

  useEffect(() => {
    if (!walletConnected || !publicKey) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setConnected(false);
        setSessionToken(null);
      }
      return;
    }

    // Connect to WebSocket
    const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';
    const newSocket = io(WS_URL);

    newSocket.on('connect', () => {
      console.log('✅ WebSocket connected');
      setConnected(true);

      // Start session
      newSocket.emit('start_session', {
        walletAddress: publicKey.toString(),
      });
    });

    newSocket.on('session_started', (data) => {
      console.log('Session started:', data);
      setSessionToken(data.sessionToken);
    });

    newSocket.on('earnings_update', (data) => {
      setTotalEarnings(data.totalEarnings);
    });

    newSocket.on('disconnect', () => {
      console.log('❌ WebSocket disconnected');
      setConnected(false);
    });

    newSocket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [walletConnected, publicKey]);

  return (
    <SocketContext.Provider value={{ socket, connected, sessionToken, totalEarnings }}>
      {children}
    </SocketContext.Provider>
  );
}

