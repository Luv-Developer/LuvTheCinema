import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { authenticate, AuthRequest } from '../middleware/auth';

export const watchHistoryRouter = Router();

watchHistoryRouter.post('/', authenticate, async (req: AuthRequest, res) => {
  const { movieId } = req.body;
  const { error } = await supabaseAdmin
    .from('watch_history')
    .upsert({
      movie_id: movieId,
      user_id: req.user.id,
      watched_at: new Date().toISOString(),
    }, { onConflict: 'user_id,movie_id' });

  if (error) return res.json({ success: false });
  res.json({ success: true });
});

watchHistoryRouter.get('/user', authenticate, async (req: AuthRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from('watch_history')
    .select(`
      *,
      movies:movie_id (*)
    `)
    .eq('user_id', req.user.id)
    .order('watched_at', { ascending: false });

  if (error) return res.json([]);
  res.json(data);
});
