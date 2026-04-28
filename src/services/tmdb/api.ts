import { Movie, MovieDetails, MovieResponse, MovieCredits, MovieVideos, SearchResult } from '@/types/movie';

const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const TMDB_API_URL = process.env.NEXT_PUBLIC_TMDB_API_URL || 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const IMAGE_SIZES = {
  poster: {
    small: 'w185',
    medium: 'w342',
    large: 'w500',
    original: 'original',
  },
  backdrop: {
    small: 'w300',
    medium: 'w780',
    large: 'w1280',
    original: 'original',
  },
  profile: {
    small: 'w45',
    medium: 'w185',
    large: 'h632',
    original: 'original',
  },
};

export function getImageUrl(path: string | null | undefined, size: string = 'original'): string {
  if (!path) return '';
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export async function fetchTrendingMovies(): Promise<Movie[]> {
  const res = await fetch(
    `${TMDB_API_URL}/trending/movie/week?api_key=${TMDB_API_KEY}&language=en-US`,
    { next: { revalidate: 3600 } }
  );
  const data: MovieResponse = await res.json();
  return data.results;
}

export async function fetchTopRatedMovies(): Promise<Movie[]> {
  const res = await fetch(
    `${TMDB_API_URL}/movie/top_rated?api_key=${TMDB_API_KEY}&language=en-US&page=1`,
    { next: { revalidate: 3600 } }
  );
  const data: MovieResponse = await res.json();
  return data.results;
}

export async function fetchUpcomingMovies(): Promise<Movie[]> {
  const res = await fetch(
    `${TMDB_API_URL}/movie/upcoming?api_key=${TMDB_API_KEY}&language=en-US&page=1`,
    { next: { revalidate: 3600 } }
  );
  const data: MovieResponse = await res.json();
  return data.results;
}

export async function fetchNowPlayingMovies(): Promise<Movie[]> {
  const res = await fetch(
    `${TMDB_API_URL}/movie/now_playing?api_key=${TMDB_API_KEY}&language=en-US&page=1`,
    { next: { revalidate: 3600 } }
  );
  const data: MovieResponse = await res.json();
  return data.results;
}

export async function fetchMovieDetails(id: number): Promise<MovieDetails> {
  const res = await fetch(
    `${TMDB_API_URL}/movie/${id}?api_key=${TMDB_API_KEY}&language=en-US`,
    { next: { revalidate: 3600 } }
  );
  return res.json();
}

export async function fetchMovieCredits(id: number): Promise<MovieCredits> {
  const res = await fetch(
    `${TMDB_API_URL}/movie/${id}/credits?api_key=${TMDB_API_KEY}&language=en-US`,
    { next: { revalidate: 3600 } }
  );
  return res.json();
}

export async function fetchMovieVideos(id: number): Promise<MovieVideos> {
  const res = await fetch(
    `${TMDB_API_URL}/movie/${id}/videos?api_key=${TMDB_API_KEY}&language=en-US`,
    { next: { revalidate: 3600 } }
  );
  return res.json();
}

export async function fetchMovieRecommendations(id: number): Promise<MovieResponse> {
  const res = await fetch(
    `${TMDB_API_URL}/movie/${id}/recommendations?api_key=${TMDB_API_KEY}&language=en-US&page=1`,
    { next: { revalidate: 3600 } }
  );
  return res.json();
}

export async function searchMovies(query: string): Promise<SearchResult[]> {
  if (!query || query.length < 2) return [];
  
  const res = await fetch(
    `${TMDB_API_URL}/search/movie?api_key=${TMDB_API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=1`,
    { next: { revalidate: 300 } }
  );
  const data: MovieResponse = await res.json();
  return data.results.map(movie => ({
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
    media_type: 'movie',
  }));
}

export async function fetchMultipleMovieCategories() {
  const [trending, topRated, upcoming, nowPlaying] = await Promise.all([
    fetchTrendingMovies(),
    fetchTopRatedMovies(),
    fetchUpcomingMovies(),
    fetchNowPlayingMovies(),
  ]);

  return {
    trending,
    topRated,
    upcoming,
    nowPlaying,
  };
}