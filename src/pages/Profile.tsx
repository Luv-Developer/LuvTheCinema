import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieCard from '../components/movies/MovieCard';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, History, User as UserIcon, LogOut, Star, MessageSquare } from 'lucide-react';

type Tab = 'history' | 'ratings' | 'comments';

export default function Profile() {
  const { user, loading: authLoading, signOut, signInWithGoogle } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('history');
  const [history, setHistory] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        let apiHistory = [];
        let apiRatings = [];
        let apiComments = [];
        
        if (user) {
          const [historyRes, ratingsRes, commentsRes] = await Promise.all([
            api.get('/watch-history/user').catch(() => ({ data: [] })),
            api.get('/ratings/user/all').catch(() => ({ data: [] })),
            api.get('/comments/user/all').catch(() => ({ data: [] }))
          ]);
          apiHistory = historyRes.data || [];
          apiRatings = ratingsRes.data || [];
          apiComments = commentsRes.data || [];
        }

        const localHistory = JSON.parse(localStorage.getItem('watchHistory') || '[]');
        
        // Merge history
        const combinedHistoryMap = new Map();
        localHistory.forEach((item: any) => combinedHistoryMap.set(item.movie_id, item));
        apiHistory.forEach((item: any) => {
           if (!combinedHistoryMap.has(item.movie_id) || new Date(item.watched_at) > new Date(combinedHistoryMap.get(item.movie_id).watched_at)) {
              combinedHistoryMap.set(item.movie_id, item);
           }
        });
        
        const sortedHistory = Array.from(combinedHistoryMap.values()).sort((a, b) => new Date(b.watched_at).getTime() - new Date(a.watched_at).getTime());

        setHistory(sortedHistory as any);
        setRatings(apiRatings as any);
        setComments(apiComments as any);
      } catch (error) {
        console.error('Failed to fetch user data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [user]);

  if (authLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-brand" /></div>;

  const tabs = [
    { id: 'history' as Tab, label: 'History', icon: History },
    { id: 'ratings' as Tab, label: 'Ratings', icon: Star },
    { id: 'comments' as Tab, label: 'Notes', icon: MessageSquare },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-6xl mx-auto space-y-12"
    >
      <section className="flex flex-col md:flex-row items-center gap-10 p-10 rounded-3xl bg-[#080808] border border-white/5">
        <div className="relative group">
          {user?.user_metadata?.avatar_url ? (
            <img src={user.user_metadata.avatar_url} alt="Profile" className="w-32 h-32 rounded-3xl object-cover grayscale hover:grayscale-0 transition-all duration-500 border border-white/10" />
          ) : (
            <div className="w-32 h-32 rounded-3xl bg-white/5 flex items-center justify-center border border-white/10">
              <UserIcon className="w-16 h-16 text-white/10" />
            </div>
          )}
          <div className="absolute -bottom-2 -right-2 bg-brand w-8 h-8 rounded-lg flex items-center justify-center border-4 border-[#080808]">
            <Star className="w-4 h-4 fill-white text-white" />
          </div>
        </div>

        <div className="flex-1 text-center md:text-left space-y-4">
          <div>
            <h1 className="text-4xl font-display font-bold tracking-tighter uppercase">{user?.user_metadata?.full_name || 'Guest Explorer'}</h1>
            <p className="text-white/40 text-sm font-medium tracking-widest uppercase mt-1">{user?.email || 'Local Library'}</p>
          </div>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/5 text-center min-w-[100px]">
              <span className="block text-2xl font-bold tracking-tighter">{history.length}</span>
              <span className="text-[10px] text-white/20 uppercase font-bold tracking-widest">Watches</span>
            </div>
            {user ? (
              <>
                <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/5 text-center min-w-[100px]">
                  <span className="block text-2xl font-bold tracking-tighter">{ratings.length}</span>
                  <span className="text-[10px] text-white/20 uppercase font-bold tracking-widest">Ratings</span>
                </div>
                <button
                  onClick={signOut}
                  className="px-8 py-3 rounded-2xl border border-white/10 hover:bg-white/10 transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest self-center"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="px-8 py-3 rounded-2xl bg-white text-black hover:bg-white/90 transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest self-center"
              >
                Sign In to Sync
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="space-y-8">
        <div className="flex justify-center border-b border-white/5">
          <div className="flex gap-12">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 text-xs font-bold uppercase tracking-[0.2em] transition-all relative ${
                  activeTab === tab.id ? 'text-white' : 'text-white/20 hover:text-white/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                </div>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-[400px]">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="animate-spin text-brand w-8 h-8" />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {activeTab === 'history' && (
                  history.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                      {history.map((item: any, index) => (
                        <MovieCard key={item.movie_id} movie={item.movies} index={index} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-24 text-white/20 italic font-serif text-3xl">The screen is dark...</div>
                  )
                )}

                {activeTab === 'ratings' && (
                  ratings.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {ratings.map((rating: any) => (
                        <div key={rating.id} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 items-center">
                          <img src={`https://image.tmdb.org/t/p/w200${rating.movies.poster_path}`} className="w-16 h-24 rounded-lg object-cover" />
                          <div className="flex-1 space-y-1">
                            <h4 className="font-bold text-sm line-clamp-1 uppercase tracking-tight">{rating.movies.title}</h4>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map(s => (
                                <Star key={s} className={`w-3 h-3 ${s <= rating.rating ? 'text-yellow-500 fill-yellow-500' : 'text-white/10'}`} />
                              ))}
                            </div>
                            <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest pt-2">
                              Rated on {new Date(rating.updated_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-24 text-white/20 italic font-serif text-3xl">Silence is golden.</div>
                  )
                )}

                {activeTab === 'comments' && (
                  comments.length > 0 ? (
                    <div className="max-w-3xl mx-auto space-y-4">
                      {comments.map((comment: any) => (
                        <div key={comment.id} className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                           <div className="flex items-center gap-2">
                             <MessageSquare className="w-3.5 h-3.5 text-brand" />
                             <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Note for {comment.movies.title}</span>
                           </div>
                           <p className="text-white/60 text-sm leading-relaxed italic">"{comment.comment}"</p>
                           <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest pt-1">
                             {new Date(comment.created_at).toLocaleDateString()}
                           </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-24 text-white/20 italic font-serif text-3xl">No scripts found.</div>
                  )
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </motion.div>
  );
}
