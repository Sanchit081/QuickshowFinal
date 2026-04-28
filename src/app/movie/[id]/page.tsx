'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Play, 
  Plus, 
  Check, 
  Star, 
  Clock, 
  Calendar, 
  Globe, 
  ChevronLeft,
  X,
  Tv
} from 'lucide-react';
import { MovieDetails, MovieCredits, MovieVideos, Video } from '@/types/movie';
import { getImageUrl, fetchMovieDetails, fetchMovieCredits, fetchMovieVideos, fetchMovieRecommendations } from '@/services/tmdb/api';
import { CarouselRow } from '@/components/movie/CarouselRow';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Modal } from '@/components/ui/Modal';
import { Movie } from '@/types/movie';
import { useAppStore } from '@/store';
import { cn, formatYear, formatRuntime } from '@/utils/format';

export default function MovieDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const movieId = Number(params.id);

  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [credits, setCredits] = useState<{ cast: any[]; crew: any[] }>({ cast: [], crew: [] });
  const [videos, setVideos] = useState<Video[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  
  const { watchlist, addToWatchlist, removeFromWatchlist } = useAppStore();
  const isWatchlisted = movie ? watchlist.includes(movie.id) : false;

  useEffect(() => {
    const loadMovieData = async () => {
      if (!movieId) return;
      
      setIsLoading(true);
      try {
        const [movieData, creditsData, videosData, recommendationsData] = await Promise.all([
          fetchMovieDetails(movieId),
          fetchMovieCredits(movieId),
          fetchMovieVideos(movieId),
          fetchMovieRecommendations(movieId),
        ]);

        setMovie(movieData);
        setCredits(creditsData || { cast: [], crew: [] });
        setVideos(videosData?.results || []);
        
        const trailer = videosData?.results?.find(
          (v: Video) => v.type === 'Trailer' && v.site === 'YouTube'
        );
        if (trailer) setTrailerKey(trailer.key);
        
        setRecommendations(recommendationsData.results || []);
      } catch (error) {
        console.error('Failed to load movie:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMovieData();
  }, [movieId]);

  if (isLoading || !movie) {
    return (
      <div className="min-h-screen pt-[64px]">
        <Skeleton className="h-[60vh] w-full" />
        <Skeleton className="h-96 w-full mt-4" />
      </div>
    );
  }

  const director = credits?.crew?.find((c: any) => c.job === 'Director');
  const mainCast = credits?.cast?.slice(0, 10) || [];

  return (
    <div className="min-h-screen">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative"
      >
        <div className="absolute inset-0 h-[70vh]">
          {movie.backdrop_path ? (
            <img
              src={getImageUrl(movie.backdrop_path, 'w1280')}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1F1F1F] to-[#0A0A0A]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/90 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
        </div>

        <div className="relative z-10 pt-32 px-4 md:px-8">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[#A3A3A3] hover:text-white mb-6"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </motion.button>

          <div className="flex flex-col md:flex-row gap-8 max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-shrink-0"
            >
              <div className="w-[280px] md:w-[320px] rounded-xl overflow-hidden shadow-2xl">
                {movie.poster_path ? (
                  <img
                    src={getImageUrl(movie.poster_path, 'w500')}
                    alt={movie.title}
                    className="w-full h-auto"
                  />
                ) : (
                  <div className="w-full h-[480px] bg-[#1F1F1F] flex items-center justify-center">
                    <span className="text-[#6B6B6B]">No Poster</span>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex-1 space-y-6"
            >
              <div>
                <h1 className="text-3xl md:text-5xl font-bold text-white font-[Poppins] mb-4">
                  {movie.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-[#A3A3A3]">
                  <span className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-500" fill="#F5C518" />
                    <span className="text-white font-medium">{(movie.vote_average || 0).toFixed(1)}</span>
                    <span className="text-sm">({movie.vote_count || 0} votes)</span>
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[#6B6B6B]" />
                  <span>{formatYear(movie.release_date)}</span>
                  {movie.runtime && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-[#6B6B6B]" />
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatRuntime(movie.runtime)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {movie.tagline && (
                <p className="text-lg text-[#A3A3A3] italic">"{movie.tagline}"</p>
              )}

              <div className="flex flex-wrap gap-2">
                {(movie.genres || []).map((genre) => (
                  <span
                    key={genre.id}
                    className="px-3 py-1 text-sm bg-[rgba(255,255,255,0.1)] rounded-full text-white"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>

              <p className="text-[#A3A3A3] text-lg max-w-2xl">{movie.overview}</p>

              {director && (
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-[#6B6B6B]">Director:</span>
                  <span className="text-white">{director.name}</span>
                </div>
              )}

              <div className="flex items-center gap-4 pt-4">
                <Link href={`/booking/${movie.id}`}>
                  <Button size="lg" className="gap-2">
                    <Play className="w-5 h-5" fill="white" />
                    Book Now
                  </Button>
                </Link>
                
                {trailerKey && (
                  <Button 
                    variant="secondary" 
                    size="lg" 
                    className="gap-2"
                    onClick={() => setTrailerKey(trailerKey)}
                  >
                    <Tv className="w-5 h-5" />
                    Watch Trailer
                  </Button>
                )}
                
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
                  {isWatchlisted ? (
                    <Check className="w-6 h-6 text-white" />
                  ) : (
                    <Plus className="w-6 h-6 text-white" />
                  )}
                </motion.button>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-16"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Top Cast</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {(mainCast || []).map((actor: any, index: number) => (
                <motion.div
                  key={actor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-[#141414] rounded-lg p-3"
                >
                  {actor.profile_path ? (
                    <img
                      src={getImageUrl(actor.profile_path, 'w185')}
                      alt={actor.name}
                      className="w-full h-[180px] object-cover rounded-lg mb-3"
                    />
                  ) : (
                    <div className="w-full h-[180px] bg-[#1F1F1F] rounded-lg mb-3 flex items-center justify-center">
                      <span className="text-[#6B6B6B] text-sm">No Image</span>
                    </div>
                  )}
                  <h3 className="text-white font-medium text-sm">{actor.name}</h3>
                  <p className="text-[#6B6B6B] text-xs">{actor.character}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {recommendations.length > 0 && (
            <div className="mt-16">
              <CarouselRow 
                title="You May Also Like" 
                movies={recommendations} 
                variant="compact"
              />
            </div>
          )}
        </div>
      </motion.div>

      <Modal
        isOpen={!!trailerKey}
        onClose={() => setTrailerKey(null)}
        title="Movie Trailer"
        size="xl"
      >
        {trailerKey && (
          <div className="aspect-video">
            <iframe
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
              title="Movie Trailer"
              className="w-full h-full rounded-lg"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </Modal>
    </div>
  );
}