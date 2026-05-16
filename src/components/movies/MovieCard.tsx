import { Link } from 'react-router-dom';
import { Star, Play } from 'lucide-react';
import { motion } from 'motion/react';

interface Movie {
  id: number;
  title: string;
  poster_path: string;
  vote_average: number;
  release_date: string;
}

export default function MovieCard({ movie, index }: { movie: Movie; index: number }) {
  const posterUrl = `https://image.tmdb.org/t/p/w780${movie.poster_path}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative hover:-translate-y-2 transition-transform duration-300"
    >
      <Link to={`/watch/${movie.id}`}>
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#1a1a1a] border border-white/5 transition-all duration-300 group-hover:border-white/20 shadow-2xl flex items-center justify-center">
          {movie.poster_path ? (
            <img
              src={posterUrl}
              alt={movie.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <span className="text-white/20 text-xs font-bold uppercase tracking-widest px-4 text-center">No Image</span>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-100 group-hover:from-brand/40 transition-colors duration-300" />
          
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/90 drop-shadow-lg px-2 py-1 bg-black/40 backdrop-blur-sm rounded-md border border-white/5 line-clamp-1 flex-1 mr-2">
              {movie.title}
            </span>
            <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-500 drop-shadow-lg bg-black/40 backdrop-blur-sm rounded-md px-1.5 py-1">
              <Star className="w-2.5 h-2.5 fill-yellow-500" />
              {movie.vote_average.toFixed(1)}
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-widest text-white/40 group-hover:text-white transition-colors">
            {movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}
          </span>
          <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Play className="w-2.5 h-2.5 fill-white text-white ml-0.5" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
