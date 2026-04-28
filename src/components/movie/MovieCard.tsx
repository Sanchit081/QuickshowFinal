'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Plus, Check, Star, Info } from 'lucide-react';
import { Movie } from '@/types/movie';
import { getImageUrl } from '@/services/tmdb/api';
import { formatYear, cn } from '@/utils/format';
import { useAppStore } from '@/store';

interface MovieCardProps {
  movie: Movie;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

export function MovieCard({ movie, size = 'md', showDetails = false }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useAppStore();

  const isWatchlisted = watchlist.includes(movie.id);

  const sizes = {
    sm: 'w-[140px] h-[210px]',
    md: 'w-[180px] h-[270px]',
    lg: 'w-[220px] h-[330px]',
  };

  const handleWatchlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWatchlisted) {
      removeFromWatchlist(movie.id);
    } else {
      addToWatchlist(movie.id);
    }
    setIsInWatchlist(!isInWatchlist);
  };

  return (
    <Link href={`/movie/${movie.id}`}>
      <motion.div
        whileHover={{ scale: 1.05, y: -8 }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        className={cn(
          'relative rounded-lg overflow-hidden cursor-pointer',
          'bg-[#141414] shadow-lg transition-shadow hover:shadow-xl',
          sizes[size]
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
        
        {movie.poster_path ? (
          <img
            src={getImageUrl(movie.poster_path, 'w342')}
            alt={movie.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-[#1F1F1F] flex items-center justify-center">
            <span className="text-[#6B6B6B] text-sm">No Poster</span>
          </div>
        )}

        {showDetails && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            className="absolute bottom-0 left-0 right-0 p-3 z-20"
          >
            <h3 className="text-white font-medium text-sm line-clamp-2 mb-1">
              {movie.title}
            </h3>
            <div className="flex items-center gap-2 text-xs text-[#A3A3A3]">
              <span className="flex items-center gap-1">
                <Star className="w-3 h-3 text-yellow-500" fill="#F5C518" />
                {movie.vote_average.toFixed(1)}
              </span>
              <span>{formatYear(movie.release_date)}</span>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: isHovered ? 1 : 0, 
            y: isHovered ? 0 : 20 
          }}
          className="absolute inset-0 flex items-center justify-center z-30 bg-black/40"
        >
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="w-12 h-12 rounded-full bg-white flex items-center justify-center"
            >
              <Play className="w-5 h-5 text-black ml-1" fill="black" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleWatchlistToggle}
              className="w-10 h-10 rounded-full bg-[rgba(255,255,255,0.2)] backdrop-blur flex items-center justify-center"
            >
              {isWatchlisted ? (
                <Check className="w-5 h-5 text-[#E50914]" />
              ) : (
                <Plus className="w-5 h-5 text-white" />
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="w-10 h-10 rounded-full bg-[rgba(255,255,255,0.2)] backdrop-blur flex items-center justify-center"
            >
              <Info className="w-5 h-5 text-white" />
            </motion.button>
          </div>
        </motion.div>

        {movie.vote_count > 0 && (
          <div className="absolute top-2 right-2 z-20">
            <div className="flex items-center gap-1 px-2 py-1 rounded bg-black/60 backdrop-blur-sm">
              <Star className="w-3 h-3 text-yellow-500" fill="#F5C518" />
              <span className="text-xs text-white font-medium">
                {movie.vote_average.toFixed(1)}
              </span>
            </div>
          </div>
        )}
      </motion.div>
    </Link>
  );
}