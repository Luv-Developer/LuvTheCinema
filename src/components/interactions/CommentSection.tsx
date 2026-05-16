import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Send, Trash2, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Comment {
  id: string;
  comment: string;
  user_id: string;
  created_at: string;
  profiles: {
    full_name: string;
    avatar_url: string;
  };
}

export default function CommentSection({ movieId }: { movieId: number }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const { user, signInWithGoogle } = useAuth();

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await api.get(`/comments/${movieId}`);
        setComments(res.data);
      } catch (error) {
        console.error('Failed to fetch comments:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchComments();
  }, [movieId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!newComment.trim()) return;

    try {
      const res = await api.post('/comments', { movieId, comment: newComment });
      setComments([res.data, ...comments]);
      setNewComment('');
    } catch (error) {
      console.error('Failed to post comment:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/comments/${id}`);
      setComments(comments.filter(c => c.id !== id));
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Community Notes ({comments.length})</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="relative group">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Leave a note..."
          className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 focus:outline-none focus:border-brand/40 transition-all min-h-[120px] resize-none text-sm placeholder:text-white/20"
        />
        <button
          type="submit"
          disabled={!newComment.trim()}
          className="absolute bottom-4 right-4 bg-white text-black p-2.5 rounded-xl hover:bg-white/90 transition-all disabled:opacity-0 disabled:scale-90 flex items-center justify-center shadow-xl"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      <div className="space-y-10">
        <AnimatePresence mode="popLayout">
          {comments.map((comment) => (
            <motion.div
              key={comment.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex gap-5 group"
            >
              {comment.profiles?.avatar_url ? (
                <img
                  src={comment.profiles.avatar_url}
                  alt={comment.profiles.full_name}
                  className="w-9 h-9 rounded-full border border-white/10 grayscale group-hover:grayscale-0 transition-all"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <UserIcon className="w-4 h-4 text-white/20" />
                </div>
              )}
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-white/90">
                      {comment.profiles?.full_name || 'Anonymous'}
                    </span>
                    <span className="text-[10px] text-white/20 font-medium">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {user?.id === comment.user_id && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-white/10 hover:text-brand transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-white/60 text-sm leading-relaxed italic">
                  "{comment.comment}"
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {!loading && comments.length === 0 && (
          <p className="text-center text-white/20 text-xs uppercase tracking-tighter py-12">No thoughts yet. Lead the conversation.</p>
        )}
      </div>
    </div>
  );
}
