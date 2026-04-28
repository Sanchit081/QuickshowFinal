'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Clock, Film } from 'lucide-react';
import { Movie } from '@/types/movie';
import { getImageUrl } from '@/services/tmdb/api';
import { useDebounce } from '@/hooks/useDebounce';
import { cn, formatYear } from '@/utils/format';

interface SearchBarProps {
  initialQuery?: string;
  onSearch?: (query: string) => void;
}

export function SearchBar({ initialQuery = '', onSearch }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const searchMovies = async () => {
      if (!debouncedQuery || debouncedQuery.length < 2) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/movies/search?q=${encodeURIComponent(debouncedQuery)}`
        );
        const data = await response.json();
        setResults(data.slice(0, 8));
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    searchMovies();
  }, [debouncedQuery]);

  const handleSelect = useCallback((movie: Movie) => {
    const newRecent = [
      movie.title,
      ...recentSearches.filter((s) => s !== movie.title).slice(0, 4),
    ];
    setRecentSearches(newRecent);
    localStorage.setItem('recentSearches', JSON.stringify(newRecent));
    setQuery('');
    setResults([]);
    setIsFocused(false);
    router.push(`/movie/${movie.id}`);
  }, [recentSearches, router]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      setIsFocused(false);
      inputRef.current?.blur();
    }
  }, [results, selectedIndex, handleSelect]);

  const handleRecentClick = (recent: string) => {
    setQuery(recent);
    if (onSearch) onSearch(recent);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <motion.div
        animate={{
          boxShadow: isFocused
            ? '0 0 0 2px rgba(229,9,20,0.3)'
            : 'none',
        }}
        className={cn(
          'relative flex items-center gap-3 px-4 rounded-lg',
          'bg-[#1F1F1F] border transition-all',
          isFocused
            ? 'border-[#E50914]'
            : 'border-[rgba(255,255,255,0.1)]'
        )}
      >
        <Search className="w-5 h-5 text-[#6B6B6B]" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder="Search for movies, TV shows..."
          className="flex-1 bg-transparent text-white placeholder:text-[#6B6B6B] focus:outline-none py-3"
        />
        {query && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setQuery('')}
            className="p-1 rounded-full hover:bg-[rgba(255,255,255,0.1)]"
          >
            <X className="w-4 h-4 text-[#6B6B6B]" />
          </motion.button>
        )}
      </motion.div>

      <AnimatePresence>
        {isFocused && (results.length > 0 || recentSearches.length > 0) && (
          <motion.div
            ref={resultsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[#141414] rounded-lg border border-[rgba(255,255,255,0.1)] shadow-xl overflow-hidden z-50"
          >
            {results.length > 0 && (
              <div className="p-2">
                <div className="text-xs text-[#6B6B6B] px-3 py-1 uppercase tracking-wider">
                  Movies
                </div>
                {results.map((movie, index) => (
                  <motion.div
                    key={movie.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => handleSelect(movie)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors',
                      selectedIndex === index
                        ? 'bg-[rgba(255,255,255,0.1)]'
                        : 'hover:bg-[rgba(255,255,255,0.05)]'
                    )}
                  >
                    {movie.poster_path ? (
                      <img
                        src={getImageUrl(movie.poster_path, 'w92')}
                        alt={movie.title}
                        className="w-10 h-14 rounded object-cover"
                      />
                    ) : (
                      <div className="w-10 h-14 rounded bg-[#1F1F1F] flex items-center justify-center">
                        <Film className="w-5 h-5 text-[#6B6B6B]" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-medium truncate">{movie.title}</h4>
                      <span className="text-sm text-[#6B6B6B]">
                        {formatYear(movie.release_date)}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {results.length === 0 && recentSearches.length > 0 && (
              <div className="p-2">
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-[#6B6B6B] uppercase tracking-wider">
                  <Clock className="w-3 h-3" />
                  Recent Searches
                </div>
                {recentSearches.map((recent) => (
                  <div
                    key={recent}
                    onClick={() => handleRecentClick(recent)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer hover:bg-[rgba(255,255,255,0.05)]"
                  >
                    <Clock className="w-4 h-4 text-[#6B6B6B]" />
                    <span className="text-white">{recent}</span>
                  </div>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <div className="w-6 h-6 border-2 border-[#E50914] border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}