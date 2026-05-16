import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/movies/MovieCard';
import { motion } from 'motion/react';
import { Loader2, TrendingUp, Sparkles } from 'lucide-react';

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendingRes, popularRes] = await Promise.all([
          api.get('/movies/trending'),
          api.get('/movies/popular')
        ]);
        setTrending(trendingRes.data.results);
        setPopular(popularRes.data.results);
      } catch (error) {
        console.error('Failed to fetch movies:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
      </div>
    );
  }

  const heroMovie = trending[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-16"
    >
      {/* Hero Section */}
      {heroMovie && (
        <section className="relative h-[70vh] rounded-3xl overflow-hidden bg-[#111] group">
          <div className="absolute inset-0">
            {heroMovie.backdrop_path ? (
              <img
                src={`https://image.tmdb.org/t/p/original${heroMovie.backdrop_path}`}
                alt={heroMovie.title}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-[#050505]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/80 via-transparent to-transparent" />
          </div>
          
          <div className="absolute bottom-12 left-12 max-w-xl space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <span className="bg-brand text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Featured</span>
              <span className="text-sm text-white/70 font-medium">
                {new Date(heroMovie.release_date).getFullYear()} • Rating {heroMovie.vote_average.toFixed(1)}
              </span>
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-7xl font-black leading-none tracking-tight uppercase"
            >
              {heroMovie.title.split(':').map((part, i) => (
                <span key={i}>{part}{i === 0 && heroMovie.title.includes(':') && <br />}</span>
              ))}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-white/60 text-sm leading-relaxed max-w-md"
            >
              {heroMovie.overview}
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-4 pt-4"
            >
              <Link to={`/watch/${heroMovie.id}`} className="bg-white text-black px-8 py-3.5 rounded-xl font-bold text-sm hover:bg-white/90 transition-all transform active:scale-95">
                Watch Now
              </Link>
              <Link to={`/watch/${heroMovie.id}`} className="bg-white/10 backdrop-blur-md border border-white/10 px-6 py-3.5 rounded-xl font-bold text-sm hover:bg-white/20 transition-all transform active:scale-95">
                View Details
              </Link>
            </motion.div>
          </div>
        </section>
      )}

      {/* Trending Section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Trending Now</h3>
          <button className="text-xs font-bold text-brand uppercase tracking-wider hover:underline">View All</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {trending.slice(1, 11).map((movie, index) => (
            <MovieCard key={movie.id} movie={movie} index={index} />
          ))}
        </div>
      </section>

      {/* Popular Section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Popular Pick</h3>
          <button className="text-xs font-bold text-brand uppercase tracking-wider hover:underline">View All</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {popular.slice(0, 10).map((movie, index) => (
            <MovieCard key={movie.id} movie={movie} index={index} />
          ))}
        </div>
      </section>
    </motion.div>
  );
}
