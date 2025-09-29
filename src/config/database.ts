import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

interface DatabaseConfig {
  uri: string;
  options: mongoose.ConnectOptions;
}

const getDatabaseConfig = (): DatabaseConfig => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  return {
    uri,
    options: {
      maxPoolSize: parseInt(process.env.MONGODB_MAX_POOL_SIZE || '10'),
      minPoolSize: parseInt(process.env.MONGODB_MIN_POOL_SIZE || '2'),
      maxIdleTimeMS: parseInt(process.env.MONGODB_MAX_IDLE_TIME_MS || '30000'),
      serverSelectionTimeoutMS: parseInt(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS || '5000'),
      socketTimeoutMS: 45000,
      bufferCommands: false,
    }
  };
};

let isConnected = false;
let connectionAttempts = 0;
const maxRetries = 5;

export const connectDB = async (): Promise<void> => {
  if (isConnected) {
    console.log('MongoDB already connected');
    return;
  }

  const config = getDatabaseConfig();

  try {
    console.log('Connecting to MongoDB...');

    mongoose.connection.on('connected', () => {
      console.log('MongoDB connected successfully');
      isConnected = true;
      connectionAttempts = 0;
    });

    mongoose.connection.on('error', (error) => {
      console.error('MongoDB connection error:', error.message);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
      isConnected = false;
    });

    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed due to app termination');
      process.exit(0);
    });

    if (process.env.NODE_ENV === 'production') {
      await connectWithRetry(config);
    } else {
      await mongoose.connect(config.uri, config.options);
    }

  } catch (error) {
    console.error('Critical MongoDB connection error:', error);
    throw error;
  }
};

const connectWithRetry = async (config: DatabaseConfig): Promise<void> => {
  while (connectionAttempts < maxRetries) {
    try {
      await mongoose.connect(config.uri, config.options);
      return;
    } catch (error) {
      connectionAttempts++;
      console.error(`Connection attempt ${connectionAttempts}/${maxRetries} failed:`, error);

      if (connectionAttempts >= maxRetries) {
        throw new Error(`Failed to connect to MongoDB after ${maxRetries} attempts`);
      }

      const delay = Math.pow(2, connectionAttempts) * 1000;
      console.log(`Waiting ${delay}ms before next attempt...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

export const disconnectDB = async (): Promise<void> => {
  if (isConnected) {
    await mongoose.connection.close();
    isConnected = false;
    console.log('MongoDB connection closed');
  }
};

export const getConnectionStatus = (): { connected: boolean; state: string } => {
  return {
    connected: isConnected && mongoose.connection.readyState === 1,
    state: mongoose.connection.readyState === 1 ? 'connected' :
           mongoose.connection.readyState === 2 ? 'connecting' :
           mongoose.connection.readyState === 3 ? 'disconnecting' : 'disconnected'
  };
};

export default connectDB;
