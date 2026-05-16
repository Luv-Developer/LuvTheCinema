import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { authenticate, AuthRequest } from '../middleware/auth';

export const ratingRouter = Router();

// Get ratings for a movie
ratingRouter.get('/:movieId', async (req, res) => {
  const { movieId } = req.params;
  const { data, error } = await supabaseAdmin
    .from('ratings')
    .select('rating, user_id')
    .eq('movie_id', movieId);

  if (error) return res.json([]);
  res.json(data);
});

// Get all user's ratings
ratingRouter.get('/user/all', authenticate, async (req: AuthRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from('ratings')
    .select(`
      *,
      movies:movie_id (*)
    `)
    .eq('user_id', req.user.id)
    .order('updated_at', { ascending: false });

  if (error) return res.json([]);
  res.json(data);
});

// Get user's rating for a movie
ratingRouter.get('/user/:movieId', authenticate, async (req: AuthRequest, res) => {
  const { movieId } = req.params;
  const { data, error } = await supabaseAdmin
    .from('ratings')
    .select('*')
    .eq('movie_id', movieId)
    .eq('user_id', req.user.id)
    .single();

  if (error && error.code !== 'PGRST116') return res.json(null);
  res.json(data || null);
});

// Upsert rating
ratingRouter.post('/', authenticate, async (req: AuthRequest, res) => {
  const { movieId, rating } = req.body;
  const { data, error } = await supabaseAdmin
    .from('ratings')
    .upsert({
      movie_id: movieId,
      user_id: req.user.id,
      rating,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,movie_id' })
    .select()
    .single();

  if (error) return res.json(null);
  res.json(data);
});
