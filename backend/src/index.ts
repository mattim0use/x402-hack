import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import { initializeSocketHandlers } from './services/socket';
import { startPaymentProcessor } from './services/paymentProcessor';
import { startBonfiresExporter } from './services/bonfiresExporter';
import { startPumpPortalWebSocket } from './services/pumpPortalWebSocket';

// Route imports
import userRoutes from './routes/users';
import projectRoutes from './routes/projects';
import surveyRoutes from './routes/surveys';
import voteRoutes from './routes/votes';
import activityRoutes from './routes/activities';
import debugRoutes from './routes/debug';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/surveys', surveyRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/debug', debugRoutes);

// Initialize WebSocket handlers
initializeSocketHandlers(io);

// Start background services
startPaymentProcessor();
startBonfiresExporter();
startPumpPortalWebSocket();

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`🚀 BoredFi backend running on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`💰 Payment processor started`);
  console.log(`🤖 Bonfires exporter started`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export { io };

