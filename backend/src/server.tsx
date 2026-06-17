import app from './app';
import env from './config/env';
import prisma from './config/database';
import fs from 'fs';

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connected successfully via Prisma');

    // Create uploads directory if not exists
    if (!fs.existsSync('./uploads')) {
      fs.mkdirSync('./uploads');
      console.log('📁 Created uploads folder');
    }

    const port = env.PORT;
    app.listen(port as number, '0.0.0.0', () => {
      console.log(`🚀 Server running in ${env.NODE_ENV} mode on http://localhost:${port}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
