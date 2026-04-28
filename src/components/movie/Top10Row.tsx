'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, Plus, Check, Star, Info } from 'lucide-react';
import { Movie } from '@/types/movie';
import { getImageUrl } from '@/services/tmdb/api';
import { formatYear, cn } from '@/utils/format';
import { useAppStore } from '@/store';

interface Top10RowProps {
  title: string;
  movies: Movie[];
}

export function Top10Row({ title, movies }: Top10RowProps) {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useAppStore();

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 800;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!movies || movies.length === 0) return null;

  const top10 = movies.slice(0, 10);

  return (
    <div className="relative py-6">
      <div className="flex items-center gap-3 px-4 md:px-8 mb-4">
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-bold text-white"
        >
          {title}
        </motion.h2>
        <div className="flex items-center gap-1 px-2 py-1 rounded bg-[#E50914]">
          <Star className="w-3 h-3 text-white" fill="white" />
          <span className="text-xs text-white font-bold">TOP 10</span>
        </div>
      </div>

      <div className="relative group">
        {canScrollLeft && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => scroll('left')}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/70 backdrop-blur flex items-center justify-center hover:bg-black/90 transition-all"
          >
            <ChevronLeft className="w-8 h-8 text-white" />
          </motion.button>
        )}

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex gap-6 overflow-x-auto carousel-hide-scrollbar px-4 md:px-8 scroll-smooth"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {top10.map((movie, index) => {
            const isWatchlisted = watchlist.includes(movie.id);

            return (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                style={{ scrollSnapAlign: 'start' }}
                className="relative flex-shrink-0"
              >
                <div className="flex items-center gap-4">
                  <Link href={`/movie/${movie.id}`}>
                    <motion.div
                      whileHover={{ scale: 1.08 }}
                      className="relative"
                    >
                      <div className="absolute -left-6 top-1/2 -translate-y-1/2 z-20">
                        <span className="text-7xl font-black text-black/50 text-stroke">
                          {index + 1}
                        </span>
                      </div>
                      
                      <div className="relative w-[240px] h-[360px] rounded-lg overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent z-10" />
                        
                        {movie.poster_path ? (
                          <img
                            src={getImageUrl(movie.poster_path, 'w342')}
                            alt={movie.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full bg-[#1F1F1F] flex items-center justify-center">
                            <span className="text-[#6B6B6B]">No Poster</span>
                          </div>
                        )}

                        <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
                          <h3 className="text-white font-semibold text-lg line-clamp-2 mb-2">
                            {movie.title}
                          </h3>
                          <div className="flex items-center gap-3 text-sm text-[#A3A3A3]">
                            <span className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500" fill="#F5C518" />
                              {movie.vote_average.toFixed(1)}
                            </span>
                            <span>{formatYear(movie.release_date)}</span>
                          </div>
                              
                          <div className="flex items-center gap-2 mt-4">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-black font-medium text-sm hover:bg-gray-100"
                              onClick={() => router.push(`/movie/${movie.id}`)}
                            >
                              <Play className="w-4 h-4" fill="black" />
                              Play
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={(e: React.MouseEvent) => {
                                e.preventDefault();
                                isWatchlisted
                                  ? removeFromWatchlist(movie.id)
                                  : addToWatchlist(movie.id);
                              }}
                              className="w-9 h-9 rounded-full bg-[rgba(255,255,255,0.2)] backdrop-blur flex items-center justify-center hover:bg-[rgba(255,255,255,0.3)]"
                            >
                              {isWatchlisted ? (
                                <Check className="w-5 h-5 text-[#E50914]" />
                              ) : (
                                <Plus className="w-5 h-5 text-white" />
                              )}
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="w-9 h-9 rounded-full bg-[rgba(255,255,255,0.2)] backdrop-blur flex items-center justify-center hover:bg-[rgba(255,255,255,0.3)]"
                            >
                              <Info className="w-5 h-5 text-white" />
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                  
                  {index < 9 && (
                    <div className="absolute right-0 top-0 bottom-0 w-[1px] bg-[rgba(255,255,255,0.1)]" />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {canScrollRight && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => scroll('right')}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/70 backdrop-blur flex items-center justify-center hover:bg-black/90 transition-all"
          >
            <ChevronRight className="w-8 h-8 text-white" />
          </motion.button>
        )}
      </div>
    </div>
  );
}