import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer as createViteServer } from 'vite';
import { movieRouter } from './server/routes/movies';
import { ratingRouter } from './server/routes/ratings';
import { commentRouter } from './server/routes/comments';
import { watchHistoryRouter } from './server/routes/watchHistory';

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for iframe & dev compatibility
}));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// API Routes
app.use('/api/movies', movieRouter);
app.use('/api/ratings', ratingRouter);
app.use('/api/comments', commentRouter);
app.use('/api/watch-history', watchHistoryRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Export app for Vercel Serverless Functions
export default app;

// Only start the Vite middleware and listen on a port if not running on Vercel
if (!process.env.VERCEL) {
  if (process.env.NODE_ENV !== 'production') {
    async function startDevServer() {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      app.listen(PORT, () => {
        console.log(`🎬 LuvTheCinema DEV server running on http://localhost:${PORT}`);
      });
    }
    startDevServer().catch(console.error);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    app.listen(PORT, () => {
      console.log(`🎬 LuvTheCinema PROD server running on port ${PORT}`);
    });
  }
}
