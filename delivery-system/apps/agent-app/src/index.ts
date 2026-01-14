import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

// استيراد الـ Routes
import authRoutes from './routes/auth.js';
import orderRoutes from './routes/orders.js';
import agentRoutes from './routes/agent.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/agent', agentRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Socket.IO للتحديثات الفورية
io.on('connection', (socket) => {
  console.log('Agent connected:', socket.id);

  // الاستماع لتحديثات الموقع
  socket.on('location-update', (data) => {
    io.emit('agent-location', {
      agentId: data.agentId,
      latitude: data.latitude,
      longitude: data.longitude,
      timestamp: new Date(),
    });
  });

  // الاستماع لتحديثات حالة الطلب
  socket.on('order-status-update', (data) => {
    io.emit('order-updated', {
      orderId: data.orderId,
      status: data.status,
      agentId: data.agentId,
      timestamp: new Date(),
    });
  });

  socket.on('disconnect', () => {
    console.log('Agent disconnected:', socket.id);
  });
});

// Error Handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'حدث خطأ في الخادم',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start Server
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 Agent App Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV}`);
});

export { app, io };
