import { useState } from 'react';
import { Star } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';

interface RatingStarsProps {
  movieId: number;
  initialRating?: number;
  onRatingChange?: (newRating: number) => void;
}

export default function RatingStars({ movieId, initialRating = 0, onRatingChange }: RatingStarsProps) {
  const [hover, setHover] = useState(0);
  const [rating, setRating] = useState(initialRating);
  const { user, signInWithGoogle } = useAuth();

  const handleRating = async (value: number) => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    try {
      setRating(value);
      await api.post('/ratings', { movieId, rating: value });
      if (onRatingChange) onRatingChange(value);
    } catch (error) {
      console.error('Failed to rate:', error);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => handleRating(star)}
          className="p-1 transition-transform active:scale-125 focus:outline-none"
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              star <= (hover || rating)
                ? 'text-yellow-500 fill-yellow-500'
                : 'text-white/10'
            }`}
          />
        </button>
      ))}
    </div>
  );
}
