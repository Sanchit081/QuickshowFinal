'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Plus, Info, Star, ChevronRight, Film } from 'lucide-react';
import { Movie } from '@/types/movie';
import { getImageUrl, fetchMultipleMovieCategories } from '@/services/tmdb/api';
import { CarouselRow } from '@/components/movie/CarouselRow';
import { Top10Row } from '@/components/movie/Top10Row';
import { AIRecommender } from '@/components/movie/AIRecommender';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAppStore } from '@/store';
import { cn, formatYear } from '@/utils/format';

export default function HomePage() {
  const [movies, setMovies] = useState<{
    trending: Movie[];
    topRated: Movie[];
    upcoming: Movie[];
    nowPlaying: Movie[];
  }>({ trending: [], topRated: [], upcoming: [], nowPlaying: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [featuredMovie, setFeaturedMovie] = useState<Movie | null>(null);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useAppStore();

  useEffect(() => {
    const loadMovies = async () => {
      try {
        const data = await fetchMultipleMovieCategories();
        setMovies(data);
        setFeaturedMovie(data.trending[0] || data.topRated[0]);
      } catch (error) {
        console.error('Failed to fetch movies:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMovies();
  }, []);

  const isWatchlisted = featuredMovie ? watchlist.includes(featuredMovie.id) : false;

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Skeleton className="h-screen w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {featuredMovie && <HeroBanner movie={featuredMovie} isWatchlisted={isWatchlisted} />}

      <div className="relative z-10 -mt-32 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A] to-[#0A0A0A]">
        <div className="px-4 md:px-8 py-8">
          <AIRecommender onRecommendations={(recs) => setMovies(prev => ({ ...prev, trending: recs }))} />
        </div>

        <Top10Row title="Top 10 Today" movies={movies.trending} />

        <CarouselRow title="Trending Now" movies={movies.trending.slice(5)} />
        
        <CarouselRow title="Top Rated" movies={movies.topRated.slice(3)} />
        
        <CarouselRow title="Upcoming" movies={movies.upcoming} />
        
        <CarouselRow title="Now Playing" movies={movies.nowPlaying} />

        <footer className="px-8 py-16 border-t border-[rgba(255,255,255,0.05)]">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-2 mb-4">
              <Film className="w-8 h-8 text-[#E50914]" />
              <span className="text-xl font-bold text-white">QuickShow</span>
            </div>
            <p className="text-[#6B6B6B] text-sm">© 2025 QuickShow. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

function HeroBanner({ movie, isWatchlisted }: { movie: Movie; isWatchlisted: boolean }) {
  const { addToWatchlist, removeFromWatchlist } = useAppStore();

  return (
    <section className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0">
        {movie.backdrop_path ? (
          <img
            src={getImageUrl(movie.backdrop_path, 'w1280')}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
        ) : movie.poster_path ? (
          <img
            src={getImageUrl(movie.poster_path, 'w1280')}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1F1F1F] to-[#0A0A0A]" />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
      </div>

      <div className="relative z-10 h-full flex items-center px-4 md:px-8">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3 text-[#E50914] font-medium">
              <span className="flex items-center gap-1 px-2 py-1 rounded bg-[#E50914]/20">
                <Star className="w-4 h-4" fill="#E50914" />
                TRENDING
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white font-[Poppins] leading-tight">
              {movie.title}
            </h1>

            <div className="flex items-center gap-4 text-[#A3A3A3]">
              <span>{formatYear(movie.release_date)}</span>
              <span className="w-1 h-1 rounded-full bg-[#6B6B6B]" />
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500" fill="#F5C518" />
                {movie.vote_average.toFixed(1)}
              </span>
              <span className="w-1 h-1 rounded-full bg-[#6B6B6B]" />
              <span>Movie</span>
            </div>

            <p className="text-[#A3A3A3] text-lg max-w-xl line-clamp-3">
              {movie.overview || 'No description available for this movie.'}
            </p>

            <div className="flex items-center gap-4 pt-4">
              <Link href={`/movie/${movie.id}`}>
                <Button size="lg" className="gap-2">
                  <Play className="w-5 h-5" fill="white" />
                  Play Now
                </Button>
              </Link>
              
              <Link href={`/movie/${movie.id}`}>
                <Button variant="secondary" size="lg" className="gap-2">
                  <Info className="w-5 h-5" />
                  More Info
                </Button>
              </Link>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => isWatchlisted ? removeFromWatchlist(movie.id) : addToWatchlist(movie.id)}
                className={cn(
                  'w-12 h-12 rounded-full flex items-center justify-center transition-all',
                  isWatchlisted
                    ? 'bg-[#E50914]'
                    : 'bg-[rgba(255,255,255,0.2)] backdrop-blur hover:bg-[rgba(255,255,255,0.3)]'
                )}
              >
                <Plus className={cn('w-6 h-6', isWatchlisted && 'text-white')} />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="flex flex-col items-center gap-2 text-[#6B6B6B]">
          <span className="text-sm">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <ChevronRight className="w-6 h-6 rotate-90" />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}