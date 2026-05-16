import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, User, LogOut, Film, PlayCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';

export default function Navbar() {
  const { user, signOut, signInWithGoogle } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <nav className="h-20 border-b border-white/10 flex items-center shrink-0 backdrop-blur-xl bg-surface/80 sticky top-0 z-50">
      <div className="container mx-auto px-10 flex items-center justify-between gap-12">
        <div className="flex items-center gap-12">
          <Link to="/" className="text-xl font-bold tracking-tighter">
            LUV<span className="text-brand">THE</span>CINEMA
          </Link>
          <div className="hidden lg:flex gap-8 text-sm font-medium text-white/40">
            <Link to="/" className="text-white border-b-2 border-brand pb-7 mt-7">Discover</Link>
            <Link to="/" className="hover:text-white transition-colors pb-7 mt-7">Movies</Link>
            <Link to="/" className="hover:text-white transition-colors pb-7 mt-7">TV Shows</Link>
            <Link to="/profile" className="hover:text-white transition-colors pb-7 mt-7">My Library</Link>
          </div>
        </div>

        <div className="flex items-center gap-6 flex-1 justify-end">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <input
              type="text"
              placeholder="Search titles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-full py-2 px-5 text-sm w-64 focus:outline-none focus:border-white/30 placeholder:text-white/20 transition-all"
            />
          </form>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3 bg-white/5 py-1.5 pl-1.5 pr-4 rounded-full border border-white/10 cursor-pointer hover:bg-white/10 transition-colors group">
                {user.user_metadata.avatar_url ? (
                  <img src={user.user_metadata.avatar_url} alt="Profile" className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <div className="w-7 h-7 bg-brand/20 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-brand" />
                  </div>
                )}
                <span className="text-xs font-semibold">{user.user_metadata.full_name || 'Account'}</span>
                <button onClick={signOut} className="ml-2 text-white/20 hover:text-white pt-0.5">
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="bg-white text-black px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-white/90 transition-all transform active:scale-95"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
