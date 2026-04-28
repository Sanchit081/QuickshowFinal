'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Film, 
  Heart, 
  Ticket, 
  Clock, 
  User, 
  Trash2,
  QrCode,
  Download,
  Calendar,
  MapPin
} from 'lucide-react';
import { Movie } from '@/types/movie';
import { fetchMultipleMovieCategories } from '@/services/tmdb/api';
import { MovieCard } from '@/components/movie/MovieCard';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store';
import { cn, formatCurrency } from '@/utils/format';

interface BookingData {
  bookingId: string;
  movieId?: number;
  movieTitle: string;
  moviePoster?: string;
  showDate: string;
  showTime: string;
  seats: { row: string; number: number; tier: string; price: number }[];
  totalPrice: number;
  date: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'watchlist' | 'bookings'>('watchlist');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { watchlist, removeFromWatchlist, user } = useAppStore();

  useEffect(() => {
    const loadWatchlistMovies = async () => {
      if (watchlist.length === 0) {
        setMovies([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const data = await fetchMultipleMovieCategories();
        const watchlistMovies = data.trending.filter((m) => watchlist.includes(m.id));
        setMovies(watchlistMovies);
      } catch (error) {
        console.error('Failed to load watchlist:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadWatchlistMovies();
  }, [watchlist]);

  const tabs = [
    { id: 'watchlist', label: 'My Watchlist', icon: Heart },
    { id: 'bookings', label: 'My Bookings', icon: Ticket },
  ];

  return (
    <div className="min-h-screen pt-[64px]">
      <div className="bg-[#0F0F0F] border-b border-[rgba(255,255,255,0.05)]">
        <div className="px-4 md:px-8 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 rounded-full bg-[#1F1F1F] flex items-center justify-center">
                <User className="w-10 h-10 text-[#6B6B6B]" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Welcome back
                </h1>
                <p className="text-[#A3A3A3]">Manage your movies and bookings</p>
              </div>
            </div>

            <div className="flex gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'watchlist' | 'bookings')}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all',
                    activeTab === tab.id
                      ? 'bg-[#E50914] text-white'
                      : 'text-[#A3A3A3] hover:text-white hover:bg-[rgba(255,255,255,0.05)]'
                  )}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'watchlist' && (
              <motion.div
                key="watchlist"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <h2 className="text-xl font-bold text-white mb-6">My Watchlist</h2>
                {movies.length === 0 ? (
                  <div className="text-center py-16">
                    <Film className="w-16 h-16 text-[#6B6B6B] mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">Your watchlist is empty</h3>
                    <p className="text-[#A3A3A3] mb-6">
                      Add movies to your watchlist to see them here
                    </p>
                    <Link href="/">
                      <Button>Browse Movies</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {movies.map((movie, index) => (
                      <motion.div
                        key={movie.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="relative group"
                      >
                        <MovieCard movie={movie} size="md" showDetails />
                        <button
                          onClick={() => removeFromWatchlist(movie.id)}
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full bg-black/60"
                        >
                          <Trash2 className="w-4 h-4 text-white" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'bookings' && (
              <motion.div
                key="bookings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <h2 className="text-xl font-bold text-white mb-6">My Bookings</h2>
                <BookingsList />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function BookingsList() {
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<BookingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const allBookings = localStorage.getItem('allBookings');
    if (allBookings) {
      setBookings(JSON.parse(allBookings));
    }
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return <div className="text-white">Loading...</div>;
  }

  if (bookings.length === 0) {
    return (
      <div className="text-center py-16">
        <Ticket className="w-16 h-16 text-[#6B6B6B] mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No bookings yet</h3>
        <p className="text-[#A3A3A3] mb-6">Book your first movie ticket</p>
        <Link href="/">
          <Button>Browse Movies</Button>
        </Link>
      </div>
    );
  }

  if (selectedBooking) {
    return (
      <TicketView 
        booking={selectedBooking} 
        onClose={() => setSelectedBooking(null)} 
      />
    );
  }

  return (
    <div className="grid gap-4">
      {bookings.map((booking, index) => (
        <motion.div
          key={booking.bookingId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="bg-[#141414] rounded-xl p-4 flex gap-4 cursor-pointer hover:bg-[#1A1A1A] transition-colors"
          onClick={() => setSelectedBooking(booking)}
        >
          <div className="w-20 h-28 rounded-lg bg-[#1F1F1F] flex items-center justify-center overflow-hidden">
            {booking.moviePoster ? (
              <img 
                src={`https://image.tmdb.org/t/p/w92${booking.moviePoster}`} 
                alt={booking.movieTitle}
                className="w-full h-full object-cover"
              />
            ) : (
              <Film className="w-8 h-8 text-[#6B6B6B]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-white truncate mb-2">
              {booking.movieTitle}
            </h3>
            <div className="flex items-center gap-4 text-sm text-[#A3A3A3] mb-2">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {booking.showDate}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {booking.showTime}
              </span>
            </div>
            <div className="text-sm text-[#A3A3A3] mb-2">
              Seats: {booking.seats.map((s) => `${s.row}${s.number}`).join(', ')}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#E50914] font-semibold">
                {formatCurrency(booking.totalPrice)}
              </span>
              <span className="text-sm text-[#6B6B6B]">Tap to view ticket</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function TicketView({ booking, onClose }: { booking: BookingData; onClose: () => void }) {
  const [qrCode, setQrCode] = useState<string>('');

  useEffect(() => {
    const generateQR = () => {
      const data = JSON.stringify({
        bookingId: booking.bookingId,
        movie: booking.movieTitle,
        date: booking.showDate,
        time: booking.showTime,
        seats: booking.seats.map((s) => `${s.row}${s.number}`),
      });
      const encoded = btoa(data);
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(encoded)}`;
      setQrCode(qrUrl);
    };
    generateQR();
  }, [booking]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-lg mx-auto"
    >
      <button
        onClick={onClose}
        className="flex items-center gap-2 text-[#A3A3A3] hover:text-white mb-4"
      >
        ← Back to bookings
      </button>

      <div className="bg-[#141414] rounded-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#E50914] to-purple-600 p-6 text-center">
          <h2 className="text-white font-bold text-xl">QuickShow</h2>
          <p className="text-white/80 text-sm">E-Ticket</p>
        </div>

        <div className="p-6">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-white mb-2">{booking.movieTitle}</h3>
            <div className="flex items-center justify-center gap-4 text-[#A3A3A3]">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {booking.showDate}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {booking.showTime}
              </span>
            </div>
          </div>

          <div className="flex justify-center mb-6">
            {qrCode && (
              <div className="bg-white p-3 rounded-xl">
                <img src={qrCode} alt="Ticket QR Code" className="w-40 h-40" />
              </div>
            )}
          </div>

          <div className="bg-[#1A1A1A] rounded-xl p-4 mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-[#6B6B6B]">Booking ID</span>
              <span className="text-white font-mono">{booking.bookingId}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-[#6B6B6B]">Seats</span>
              <span className="text-white">{booking.seats.map((s) => `${s.row}${s.number}`).join(', ')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#6B6B6B]">Total Paid</span>
              <span className="text-green-400 font-semibold">{formatCurrency(booking.totalPrice)}</span>
            </div>
          </div>

          <div className="text-center text-xs text-[#6B6B6B]">
            Show this QR code at the theater entrance
          </div>
        </div>

        <div className="p-4 border-t border-[rgba(255,255,255,0.1)] flex gap-3">
          <Button onClick={() => window.print()} className="flex-1 gap-2">
            <Download className="w-4 h-4" />
            Download
          </Button>
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Back
          </Button>
        </div>
      </div>
    </motion.div>
  );
}