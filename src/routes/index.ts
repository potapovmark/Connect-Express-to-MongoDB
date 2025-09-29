import { Router } from 'express';
import todoRoutes from './todos';
import { getConnectionStatus } from '@/config/database';

const router = Router();

router.use('/todos', todoRoutes);

router.get('/health', async (req, res) => {
  try {
    const dbStatus = getConnectionStatus();
    const healthData = {
      success: true,
      message: 'API is working normally',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        status: dbStatus.connected ? 'connected' : 'disconnected',
        state: dbStatus.state,
        host: process.env.MONGODB_URI ? 'configured' : 'not configured'
      },
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
      }
    };

    if (!dbStatus.connected) {
      return res.status(503).json({
        ...healthData,
        success: false,
        message: 'API is working but database is unavailable'
      });
    }

    res.json(healthData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking system status',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

export default router;
