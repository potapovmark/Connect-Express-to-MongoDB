import { Router } from 'express';
import todoRoutes from './todos';

const router = Router();

router.use('/todos', todoRoutes);

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API работает нормально',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

export default router;
