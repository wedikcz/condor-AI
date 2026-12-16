import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createChatRouter } from './src/server/chatRouter.ts';
import { JsonChatStore } from './src/server/chatStore.ts';
import { GeminiInteractionsProvider } from './src/server/geminiProvider.ts';
import { createAgentGatewayRouter } from './src/server/agentGatewayRouter.ts';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT ?? 3000);
  const dataDir = path.resolve(process.cwd(), '.data');

  app.use(
    express.json({
      verify: (req: any, _res, buf) => {
        req.rawBody = buf.toString('utf-8');
      },
    })
  );

  const store = new JsonChatStore(dataDir);
  const provider = new GeminiInteractionsProvider();

  app.use('/api/chat', createChatRouter({ store, provider }));
  app.use('/api/gateway', createAgentGatewayRouter());

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Condor Nexus AI server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
