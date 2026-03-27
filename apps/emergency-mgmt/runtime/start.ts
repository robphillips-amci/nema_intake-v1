// ✅ GENERATED ONCE - You own this file
// Unified server startup - serves both API and Frontend

// Load environment variables from .env file FIRST
import 'dotenv/config';

import { createApp } from './server.js';
import { initializeMCP, createChatEndpoint } from '@cohesive/mcp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function startUnifiedServer() {
  const isDev = process.env.NODE_ENV !== 'production';
  const port = parseInt(process.env.PORT || '3000');

  // Run migrations if enabled (only load migrate.ts when actually needed)
  if (process.env.RUN_MIGRATIONS !== 'false' && !isDev) {
    const { runMigrations } = await import('./migrate.js');
    await runMigrations();
  }

  const app = createApp();

  // Initialize MCP integration (conversational AI)
  await initializeMCP(app, {
    openapiDir: join(__dirname, '../generated/api/openapi'),
    baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api/v1',
    userContext: () => ({
      userId: 'prototype-user-123',
      tenantId: 'tenant-1'
    })
  });

  // Register chat endpoint
  app.use('/api/chat', createChatEndpoint());

  if (isDev) {
    // Development: Use Vite dev server
    const { createServer } = await import('vite');

    const vite = await createServer({
      root: join(__dirname, '..'),
      server: {
        middlewareMode: true,
        hmr: {
          protocol: 'ws',
          host: 'localhost',
          port: port + 1,
        },
      },
      appType: 'spa',
    });

    app.use(vite.middlewares);
    console.log(`\n🚀 Development Server Starting...\n`);
  } else {
    // Production: Serve static files
    const express = await import('express');
    const distPath = join(__dirname, '../dist/web');

    app.use(express.static(distPath));

    // SPA fallback
    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api') && !req.path.startsWith('/health')) {
        res.sendFile(join(distPath, 'index.html'));
      }
    });

    console.log(`\n🚀 Production Server Starting...\n`);
  }

  app.listen(port, () => {
    console.log(`✅ Server running on http://localhost:${port}`);
    console.log(`\n📍 Available endpoints:`);
    console.log(`   • Frontend:    http://localhost:${port}`);
    console.log(`   • API:         http://localhost:${port}/api`);
    console.log(`   • Health:      http://localhost:${port}/health`);
    console.log(`\n👉 Open http://localhost:${port} in your browser\n`);
  });
}

startUnifiedServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
