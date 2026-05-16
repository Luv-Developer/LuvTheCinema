import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import RatingStars from '../components/interactions/RatingStars';
import CommentSection from '../components/interactions/CommentSection';
import { motion } from 'motion/react';
import { Loader2, Calendar, Clock, Info, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  backdrop_path: string;
  poster_path: string;
  release_date: string;
  runtime: number;
  vote_average: number;
  genres: { id: number; name: string }[];
}

export default function Watch() {
  const { id } = useParams();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRating, setUserRating] = useState<number>(0);
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [movieRes, userRatingRes] = await Promise.all([
          api.get(`/movies/${id}`),
          user ? api.get(`/ratings/user/${id}`).catch(() => ({ data: null })) : { data: null }
        ]);
        setMovie(movieRes.data);
        if (userRatingRes.data) setUserRating(userRatingRes.data.rating);
        
        // Track watch history locally
        const localHistory = JSON.parse(localStorage.getItem('watchHistory') || '[]');
        const newEntry = {
          movie_id: Number(id),
          watched_at: new Date().toISOString(),
          movies: movieRes.data
        };
        const updatedHistory = [newEntry, ...localHistory.filter((item: any) => item.movie_id !== Number(id))].slice(0, 50);
        localStorage.setItem('watchHistory', JSON.stringify(updatedHistory));

        // Track watch history in db
        if (user) {
          api.post('/watch-history', { movieId: id }).catch(err => console.error('Failed to update watch history:', err));
        }
      } catch (error) {
        console.error('Failed to fetch movie details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
      </div>
    );
  }

  if (!movie) return <div className="text-center py-20">Movie not found</div>;

  const embedUrl = `https://vidsrc.cc/v2/embed/movie/${movie.id}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-12"
    >
      {/* Video Player Section */}
      <section className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-2xl glass border border-white/10">
        <iframe
          src={embedUrl}
          className="w-full h-full"
          frameBorder="0"
          allowFullScreen
        ></iframe>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Left Column: Details */}
        <div className="lg:col-span-3 space-y-12">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none">
              {movie.title}
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-white/40 text-xs font-bold uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(movie.release_date).getFullYear()}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                {movie.runtime}m
              </div>
              <div className="flex items-center gap-2 text-yellow-500">
                <div className="bg-yellow-500/10 px-2 py-1 rounded border border-yellow-500/20 flex items-center gap-1">
                  IMDb {movie.vote_average.toFixed(1)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {movie.genres.map(g => (
                  <span key={g.id} className="bg-white/5 px-2 py-1 rounded border border-white/10">{g.name}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Synopsis</h4>
            <p className="text-white/60 text-base leading-loose max-w-3xl">
              {movie.overview}
            </p>
          </div>

          <CommentSection movieId={movie.id} />
        </div>

        {/* Right Column: Sidebar */}
        <aside className="space-y-8 bg-[#080808] border-l border-white/5 -mb-20 -mt-12 p-8 lg:block hidden">
          <div className="space-y-8 sticky top-28">
            <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-6">Rate this title</h4>
              <RatingStars movieId={movie.id} initialRating={userRating} />
              <p className="text-[10px] text-white/20 mt-4 uppercase text-center tracking-tighter">Share your thoughts with the community</p>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[2/3] border border-white/5 shadow-2xl grayscale hover:grayscale-0 transition-all duration-500">
              {movie.poster_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w780${movie.poster_path}`}
                  alt={movie.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-white/5 flex items-center justify-center text-white/20 text-xs uppercase tracking-widest font-bold">No Image</div>
              )}
            </div>
            
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40">Info</h4>
              <div className="grid grid-cols-2 gap-4 text-[11px]">
                <div className="space-y-1">
                  <span className="text-white/20 block uppercase tracking-tighter">Budget</span>
                  <span className="text-white/60">Professional</span>
                </div>
                <div className="space-y-1">
                  <span className="text-white/20 block uppercase tracking-tighter">Status</span>
                  <span className="text-white/60">Released</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
