import { Router } from 'express';
import { tmdbService } from '../services/tmdbService';

export const movieRouter = Router();

movieRouter.get('/popular', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const data = await tmdbService.getPopularMovies(page);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

movieRouter.get('/trending', async (req, res) => {
  try {
    const data = await tmdbService.getTrendingMovies();
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

movieRouter.get('/search', async (req, res) => {
  try {
    const query = req.query.q as string;
    const page = parseInt(req.query.page as string) || 1;
    if (!query) return res.status(400).json({ error: 'Query is required' });
    const data = await tmdbService.searchMovies(query, page);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

movieRouter.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = await tmdbService.getMovieDetails(id);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
