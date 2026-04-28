'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap, ChevronRight, Loader2, Heart, Star, Ghost, Rocket, Smile, Popcorn, MessageSquare, Send, X, Bot } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Movie } from '@/types/movie';
import { getImageUrl } from '@/services/tmdb/api';
import { cn } from '@/utils/format';

interface AIRecommenderProps {
  onRecommendations: (movies: Movie[]) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  movies?: Movie[];
}

const GENRE_MAPPING: Record<string, number> = {
  action: 28,
  adventure: 12,
  animation: 16,
  comedy: 35,
  crime: 80,
  documentry: 99,
  drama: 18,
  family: 10751,
  fantasy: 14,
  history: 36,
  horror: 27,
  music: 10402,
  mystery: 9648,
  romance: 10749,
  scifi: 878,
  thriller: 53,
  war: 10752,
  western: 37,
};

const GENRE_LABELS: { id: string; label: string; color: string }[] = [
  { id: 'action', label: 'Action', color: 'from-red-500 to-orange-600' },
  { id: 'comedy', label: 'Comedy', color: 'from-yellow-500 to-amber-600' },
  { id: 'drama', label: 'Drama', color: 'from-blue-500 to-indigo-600' },
  { id: 'horror', label: 'Horror', color: 'from-gray-700 to-gray-900' },
  { id: 'romance', label: 'Romance', color: 'from-pink-500 to-rose-600' },
  { id: 'scifi', label: 'Sci-Fi', color: 'from-purple-500 to-violet-600' },
  { id: 'thriller', label: 'Thriller', color: 'from-indigo-500 to-purple-600' },
  { id: 'animation', label: 'Animation', color: 'from-cyan-500 to-teal-600' },
  { id: 'adventure', label: 'Adventure', color: 'from-green-500 to-emerald-600' },
  { id: 'mystery', label: 'Mystery', color: 'from-violet-500 to-purple-600' },
];

export function AIRecommender({ onRecommendations }: AIRecommenderProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [genreResults, setGenreResults] = useState<Movie[]>([]);

  const startChat = () => {
    setMessages([
      {
        id: '1',
        role: 'bot',
        content: "Hey! I'm your movie buddy 🤖 What kind of movie are you in the mood for?",
      },
    ]);
    setIsOpen(true);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const lowerInput = input.toLowerCase();
    let matchedGenre: string | null = null;

    for (const genre of GENRE_LABELS) {
      if (lowerInput.includes(genre.label.toLowerCase())) {
        matchedGenre = genre.id;
        break;
      }
    }

    if (!matchedGenre) {
      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: "I'm not sure I understood that. Try telling me a genre like Action, Comedy, Horror, Romance, Sci-Fi, or just click one below!",
      };
      setMessages((prev) => [...prev, response]);
      setIsLoading(false);
      return;
    }

    const genreId = GENRE_MAPPING[matchedGenre];

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=2b9653794598f8e20159cf6d64827b84&with_genres=${genreId}&sort_by=popularity.desc&language=en-US&page=1`
      );
      const data = await res.json();

      const movies: Movie[] = data.results?.slice(0, 6) || [];

      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: 'Here are some great ' + matchedGenre + ' movies for you!',
        movies,
      };

      setMessages((prev) => [...prev, response]);
      setSelectedGenre(matchedGenre);
      setGenreResults(movies);
      onRecommendations(movies);
    } catch (error) {
      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: "Oops! Something went wrong. Let's try again!",
      };
      setMessages((prev) => [...prev, response]);
    }

    setIsLoading(false);
  };

  const handleGenreClick = async (genreId: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: `I want to watch ${genreId} movies`,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const tmdbGenreId = GENRE_MAPPING[genreId];
    if (!tmdbGenreId) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=2b9653794598f8e20159cf6d64827b84&with_genres=${tmdbGenreId}&sort_by=popularity.desc&language=en-US&page=1`
      );
      const data = await res.json();

      const movies: Movie[] = data.results?.slice(0, 6) || [];

      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: `Here are some great ${genreId} movies for you! 🎬`,
        movies,
      };

      setMessages((prev) => [...prev, response]);
      setSelectedGenre(genreId);
      setGenreResults(movies);
      onRecommendations(movies);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }

    setIsLoading(false);
  };

  const closeChat = () => {
    setIsOpen(false);
  };

  return (
    <>
      <motion.button
        onClick={startChat}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-[#E50914] to-[#FF6B6B] text-white font-semibold rounded-full shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition-all"
      >
        <Bot className="w-5 h-5" />
        <span className="hidden sm:inline">AI Movie Buddy</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[90vw] h-[500px] bg-[#0F0F0F] rounded-2xl border border-[rgba(255,255,255,0.1)] overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#E50914] to-[#FF6B6B]">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-white" />
                <span className="font-semibold text-white">AI Movie Buddy</span>
              </div>
              <button onClick={closeChat} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    'flex',
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  <div
                    className={cn(
                      'max-w-[85%] rounded-2xl px-4 py-2',
                      msg.role === 'user'
                        ? 'bg-[#E50914] text-white'
                        : 'bg-[#1A1A1A] text-white'
                    )}
                  >
                    <p className="text-sm">{msg.content}</p>

                    {msg.movies && msg.movies.length > 0 && (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {msg.movies.map((movie) => (
                          <Link
                            key={movie.id}
                            href={`/movie/${movie.id}`}
                            className="block"
                          >
                            <div className="aspect-[2/3] rounded-lg overflow-hidden bg-[#252525]">
                              {movie.poster_path ? (
                                <img
                                  src={getImageUrl(movie.poster_path, 'w185')}
                                  alt={movie.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs text-[#6B6B6B]">
                                  No IMG
                                </div>
                              )}
                            </div>
                            <p className="text-xs text-white mt-1 line-clamp-1">
                              {movie.title}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-[#1A1A1A] rounded-2xl px-4 py-2">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-[#E50914]" />
                      <span className="text-sm text-white">Thinking...</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="p-3 border-t border-[rgba(255,255,255,0.08)]">
              <div className="flex flex-wrap gap-2 mb-3">
                {GENRE_LABELS.slice(0, 6).map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => handleGenreClick(genre.id)}
                    disabled={isLoading}
                    className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#252525] rounded-full text-xs text-white transition-colors"
                  >
                    {genre.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Tell me what you want to watch..."
                  className="flex-1 px-4 py-2 bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] rounded-full text-white text-sm placeholder:text-[#4A4A4A] focus:border-[#E50914] focus:outline-none"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="p-2 bg-[#E50914] hover:bg-[#B20710] rounded-full text-white disabled:opacity-50 transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}