import 'dotenv/config';
import { startServer } from './api/server.js';

console.log('Cohesive Platform Starting...');
console.log(`Environment: ${process.env.NODE_ENV}`);

// Start the API server
startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
