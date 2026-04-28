'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, Film, X, SlidersHorizontal } from 'lucide-react';
import { Movie } from '@/types/movie';
import { searchMovies, fetchTrendingMovies, fetchTopRatedMovies } from '@/services/tmdb/api';
import { MovieCard } from '@/components/movie/MovieCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils/format';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [genreFilter, setGenreFilter] = useState<string | null>(null);

  useEffect(() => {
    const loadInitialMovies = async () => {
      setIsLoading(true);
      try {
        const data = await fetchTrendingMovies();
        setMovies(data);
      } catch (error) {
        console.error('Failed to fetch movies:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialMovies();
  }, []);

  useEffect(() => {
    const search = async () => {
      if (!query || query.length < 2) {
        if (!query) {
          const data = await fetchTrendingMovies();
          setMovies(data);
        }
        return;
      }

      setIsLoading(true);
      try {
        const results = await searchMovies(query);
        setMovies(results as unknown as Movie[]);
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounce = setTimeout(search, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const genres = [
    'Action',
    'Adventure',
    'Animation',
    'Comedy',
    'Crime',
    'Documentary',
    'Drama',
    'Family',
    'Fantasy',
    'History',
    'Horror',
    'Music',
    'Mystery',
    'Romance',
    'Science Fiction',
    'Thriller',
    'War',
    'Western',
  ];

  return (
    <div className="min-h-screen pt-[64px]">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-[72px] z-20 bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-[rgba(255,255,255,0.05)]"
      >
        <div className="px-4 md:px-8 py-4">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B6B6B]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for movies..."
                className="w-full h-14 pl-14 pr-12 bg-[#1F1F1F] border border-[rgba(255,255,255,0.1)] rounded-xl text-white placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#E50914] transition-all text-lg"
                autoFocus
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1"
                >
                  <X className="w-5 h-5 text-[#6B6B6B]" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 mt-4 overflow-x-auto carousel-hide-scrollbar pb-2">
              <button
                onClick={() => setGenreFilter(null)}
                className={cn(
                  'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all',
                  genreFilter === null
                    ? 'bg-[#E50914] text-white'
                    : 'bg-[#1F1F1F] text-[#A3A3A3] hover:text-white'
                )}
              >
                All
              </button>
              {genres.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setGenreFilter(genre)}
                  className={cn(
                    'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all',
                    genreFilter === genre
                      ? 'bg-[#E50914] text-white'
                      : 'bg-[#1F1F1F] text-[#A3A3A3] hover:text-white'
                  )}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="px-4 md:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-[300px]" />
              ))}
            </div>
          ) : movies.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <Film className="w-16 h-16 text-[#6B6B6B] mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">No movies found</h2>
              <p className="text-[#A3A3A3]">Try a different search term</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <p className="text-[#A3A3A3] mb-6">
                {movies.length} {movies.length === 1 ? 'result' : 'results'} found
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {movies.map((movie, index) => (
                  <motion.div
                    key={movie.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                  >
                    <MovieCard movie={movie} size="md" showDetails />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}