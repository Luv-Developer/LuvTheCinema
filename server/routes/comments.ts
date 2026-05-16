import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { authenticate, AuthRequest } from '../middleware/auth';

export const commentRouter = Router();

// Get comments for a movie with profiles
commentRouter.get('/:movieId', async (req, res) => {
  const { movieId } = req.params;
  const { data, error } = await supabaseAdmin
    .from('comments')
    .select(`
      *,
      profiles:user_id (full_name, avatar_url)
    `)
    .eq('movie_id', movieId)
    .order('created_at', { ascending: false });

  if (error) return res.json([]);
  res.json(data);
});

// Get all user's comments
commentRouter.get('/user/all', authenticate, async (req: AuthRequest, res) => {
  const { data, error } = await supabaseAdmin
    .from('comments')
    .select(`
      *,
      movies:movie_id (*)
    `)
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) return res.json([]);
  res.json(data);
});

// Add comment
commentRouter.post('/', authenticate, async (req: AuthRequest, res) => {
  const { movieId, comment } = req.body;
  const { data, error } = await supabaseAdmin
    .from('comments')
    .insert({
      movie_id: movieId,
      user_id: req.user.id,
      comment,
    })
    .select(`
      *,
      profiles:user_id (full_name, avatar_url)
    `)
    .single();

  if (error) return res.json(null);
  res.json(data);
});

// Delete comment
commentRouter.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { error } = await supabaseAdmin
    .from('comments')
    .delete()
    .eq('id', id)
    .eq('user_id', req.user.id);

  if (error) return res.json({ success: false });
  res.json({ success: true });
});
