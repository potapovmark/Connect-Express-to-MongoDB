import express from 'express';
import cors from 'cors';
import routes from './routes';
import { errorHandler, notFoundHandler } from '@/middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api', routes);

app.get('/', (req, res) => {
  res.json({
    message: 'Todo REST API',
    version: '1.0.0',
    documentation: '/api/health',
    endpoints: {
      todos: '/api/todos',
      health: '/api/health'
    }
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
  console.log(`📊 Проверка здоровья: http://localhost:${PORT}/api/health`);
  console.log(`📝 Todos API: http://localhost:${PORT}/api/todos`);
});

export default app;
