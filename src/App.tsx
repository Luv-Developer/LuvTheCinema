import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Home from './pages/Home';
import Watch from './pages/Watch';
import SearchResults from './pages/SearchResults';
import Profile from './pages/Profile';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="relative min-h-screen">
          <div className="atmosphere" />
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/watch/:id" element={<Watch />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </AnimatePresence>
          </main>
          <footer className="py-12 border-t border-white/5 text-center text-white/40 text-sm">
            <p>&copy; {new Date().getFullYear()} LuvTheCinema. Built for the movie lovers.</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
