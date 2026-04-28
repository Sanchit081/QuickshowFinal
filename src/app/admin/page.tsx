'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Film, BarChart3, Plus, Edit, Trash2, Ticket, 
  LogOut, Save, X, Image, Search, ArrowLeft, LayoutGrid, Users, DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn, formatCurrency } from '@/utils/format';

const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = '123456';

interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_url: string;
  backdrop_url: string;
  release_date: string;
  rating: number;
  runtime: number;
  genres: string;
  addedAt?: string;
}

interface Booking {
  id?: string;
  bookingId?: string;
  movieTitle?: string;
  movieId?: number;
  seats: { row: string; number: number; tier: string; price: number }[];
  totalPrice: number;
  showDate?: string;
  showTime?: string;
  date: string;
}

interface AdminStats {
  totalMovies: number;
  totalBookings: number;
  totalRevenue: number;
  totalUsers: number;
  todayBookings: number;
  todayRevenue: number;
}

const STATS_CARDS = [
  { label: 'Total Movies', value: 0, icon: Film, color: 'blue', key: 'totalMovies' as const },
  { label: 'Total Bookings', value: 0, icon: Ticket, color: 'green', key: 'totalBookings' as const },
  { label: 'Total Revenue', value: '', icon: DollarSign, color: 'yellow', key: 'totalRevenue' as const },
  { label: 'Total Users', value: 0, icon: Users, color: 'purple', key: 'totalUsers' as const },
];

const TAB_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'movies', label: 'Manage Movies', icon: Film },
  { id: 'bookings', label: 'All Bookings', icon: Ticket },
];

const COLOR_CLASSES: Record<string, string> = {
  blue: 'bg-blue-500/20 text-blue-400',
  green: 'bg-green-500/20 text-green-400',
  yellow: 'bg-yellow-500/20 text-yellow-400',
  purple: 'bg-purple-500/20 text-purple-400',
  red: 'bg-red-500/20 text-red-400',
};

export default function AdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'movies' | 'bookings'>('dashboard');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalMovies: 0,
    totalBookings: 0,
    totalRevenue: 0,
    totalUsers: 0,
    todayBookings: 0,
    todayRevenue: 0,
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [newMovie, setNewMovie] = useState<Movie>({
    id: 0,
    title: '',
    overview: '',
    poster_url: '',
    backdrop_url: '',
    release_date: '',
    rating: 0,
    runtime: 0,
    genres: '',
  });

  useEffect(() => {
    const adminUser = localStorage.getItem('adminUser');
    if (!adminUser) {
      router.push('/auth/login');
      return;
    }

    const savedMovies = localStorage.getItem('adminMovies');
    const savedBookings = localStorage.getItem('allBookings');
    const adminMovies = savedMovies ? JSON.parse(savedMovies) : [];
    const adminBookings = savedBookings ? JSON.parse(savedBookings) : [];

    setMovies(adminMovies);
    setBookings(adminBookings);
    updateStats(adminMovies, adminBookings);
  }, [router]);

  const updateStats = (moviesData: Movie[], bookingsData: Booking[]) => {
    const totalRevenue = bookingsData.reduce((sum: number, b: Booking) => sum + b.totalPrice, 0);
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = bookingsData.filter((b: Booking) => b.date === today);
    const todayRevenue = todayBookings.reduce((sum: number, b: Booking) => sum + b.totalPrice, 0);

    setStats({
      totalMovies: moviesData.length,
      totalBookings: bookingsData.length,
      totalRevenue,
      totalUsers: 1250 + bookingsData.length,
      todayBookings: todayBookings.length,
      todayRevenue,
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('adminUser');
    router.push('/');
  };

  const handleAddMovie = () => {
    if (!newMovie.title.trim()) return;
    
    const movie: Movie = {
      ...newMovie,
      id: Date.now(),
      addedAt: new Date().toISOString(),
    };
    const updatedMovies = [...movies, movie];
    setMovies(updatedMovies);
    localStorage.setItem('adminMovies', JSON.stringify(updatedMovies));
    setShowAddModal(false);
    setNewMovie({
      id: 0,
      title: '',
      overview: '',
      poster_url: '',
      backdrop_url: '',
      release_date: '',
      rating: 0,
      runtime: 0,
      genres: '',
    });
    updateStats(updatedMovies, bookings);
  };

  const handleUpdateMovie = () => {
    if (!editingMovie) return;
    const updatedMovies = movies.map(m => m.id === editingMovie.id ? editingMovie : m);
    setMovies(updatedMovies);
    localStorage.setItem('adminMovies', JSON.stringify(updatedMovies));
    setEditingMovie(null);
    updateStats(updatedMovies, bookings);
  };

  const handleDeleteMovie = (id: number) => {
    if (!confirm('Delete this movie?')) return;
    const updatedMovies = movies.filter(m => m.id !== id);
    setMovies(updatedMovies);
    localStorage.setItem('adminMovies', JSON.stringify(updatedMovies));
    updateStats(updatedMovies, bookings);
  };

  const filteredMovies = movies.filter(m => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.genres.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderStatsCards = () => (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STATS_CARDS.map((stat, i) => (
        <motion.div
          key={stat.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-[#1A1A1A] rounded-xl p-5 border border-[rgba(255,255,255,0.05)]"
        >
          <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center mb-3', COLOR_CLASSES[stat.color])}>
            <stat.icon className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-white">
            {stat.key === 'totalRevenue' ? formatCurrency(stats[stat.key as keyof AdminStats] as number) : stats[stat.key as keyof AdminStats]}
          </p>
          <p className="text-sm text-[#6B6B6B]">{stat.label}</p>
        </motion.div>
      ))}
    </div>
  );

  const renderDashboard = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Dashboard Overview</h2>
      {renderStatsCards()}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1A1A1A] rounded-xl p-5 border border-[rgba(255,255,255,0.05)]">
          <h3 className="text-lg font-semibold text-white mb-4">Today&apos;s Activity</h3>
          <div className="space-y-3">
            <div className="flex justify-between p-3 bg-[#141414] rounded-lg">
              <span className="text-[#6B6B6B]">Bookings</span>
              <span className="text-white font-semibold">{stats.todayBookings}</span>
            </div>
            <div className="flex justify-between p-3 bg-[#141414] rounded-lg">
              <span className="text-[#6B6B6B]">Revenue</span>
              <span className="text-green-400 font-semibold">{formatCurrency(stats.todayRevenue)}</span>
            </div>
          </div>
        </div>

        <div className="bg-[#1A1A1A] rounded-xl p-5 border border-[rgba(255,255,255,0.05)]">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center gap-2 p-3 bg-[#E50914] hover:bg-[#B20710] rounded-lg text-white font-medium transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Movie
            </button>
            <button
              onClick={() => {}}
              className="flex items-center justify-center gap-2 p-3 bg-[#141414] hover:bg-[#1F1F1F] rounded-lg text-white font-medium transition-colors"
            >
              Download
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderMovies = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-white">Manage Movies</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
            <input
              type="text"
              placeholder="Search movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-2 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white placeholder:text-[#6B6B6B] focus:border-[#E50914] focus:outline-none"
            />
          </div>
          <Button onClick={() => setShowAddModal(true)} className="gap-2">
            <Plus className="w-5 h-5" />
            Add Movie
          </Button>
        </div>
      </div>

      <div className="bg-[#1A1A1A] rounded-xl overflow-hidden border border-[rgba(255,255,255,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.08)]">
                <th className="text-left text-[#6B6B6B] font-medium p-4">Movie</th>
                <th className="text-left text-[#6B6B6B] font-medium p-4 hidden sm:table-cell">Genres</th>
                <th className="text-left text-[#6B6B6B] font-medium p-4 hidden md:table-cell">Rating</th>
                <th className="text-right text-[#6B6B6B] font-medium p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMovies.length > 0 ? (
                filteredMovies.map((movie) => (
                  <tr key={movie.id} className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[#141414]">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {movie.poster_url ? (
                          <img src={movie.poster_url} alt={movie.title} className="w-10 h-14 object-cover rounded" />
                        ) : (
                          <div className="w-10 h-14 bg-[#1F1F1F] rounded flex items-center justify-center">
                            <Image className="w-4 h-4 text-[#6B6B6B]" />
                          </div>
                        )}
                        <span className="text-white font-medium">{movie.title}</span>
                      </div>
                    </td>
                    <td className="p-4 text-[#6B6B6B] hidden sm:table-cell">{movie.genres}</td>
                    <td className="p-4 hidden md:table-cell">
                      <span className="text-yellow-500">★ {movie.rating}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditingMovie(movie)}
                          className="p-2 rounded-lg hover:bg-[#1F1F1F] text-blue-400"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteMovie(movie.id)}
                          className="p-2 rounded-lg hover:bg-[#1F1F1F] text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-[#6B6B6B]">
                    {searchQuery ? 'No movies found' : 'No movies yet. Click "Add Movie"!'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );

  const renderBookings = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h2 className="text-2xl font-bold text-white">All Bookings</h2>
      
      <div className="bg-[#1A1A1A] rounded-xl overflow-hidden border border-[rgba(255,255,255,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.08)]">
                <th className="text-left text-[#6B6B6B] font-medium p-4">Booking ID</th>
                <th className="text-left text-[#6B6B6B] font-medium p-4">Movie</th>
                <th className="text-left text-[#6B6B6B] font-medium p-4 hidden sm:table-cell">Seats</th>
                <th className="text-left text-[#6B6B6B] font-medium p-4">Date</th>
                <th className="text-right text-[#6B6B6B] font-medium p-4">Amount</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? (
                bookings.map((booking, i) => (
                  <tr key={i} className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[#141414]">
                    <td className="p-4 text-white font-mono text-sm">{booking.bookingId}</td>
                    <td className="p-4 text-white">{booking.movieTitle || 'Unknown'}</td>
                    <td className="p-4 text-[#6B6B6B] hidden sm:table-cell">
                      {booking.seats?.map((s) => `${s.row}${s.number}`).join(', ') || '-'}
                    </td>
                    <td className="p-4 text-[#6B6B6B]">{booking.showDate}</td>
                    <td className="p-4 text-right text-green-400 font-semibold">
                      {formatCurrency(booking.totalPrice)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#6B6B6B]">
                    No bookings yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen pt-[64px] bg-[#0A0A0A] flex">
      {/* Sidebar - Fixed position with proper z-index */}
      <aside className="fixed left-0 top-[64px] bottom-0 w-[240px] bg-[#111111] border-r border-[rgba(255,255,255,0.05)] z-30 overflow-y-auto hidden lg:block">
        <div className="p-5 space-y-1">
          <Link href="/" className="flex items-center gap-2 text-sm text-[#6B6B6B] hover:text-white mb-4 px-3">
            <ArrowLeft className="w-4 h-4" />
            Back to Site
          </Link>
          
          <div className="h-px bg-[rgba(255,255,255,0.05)] my-3" />
          
          {TAB_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left font-medium transition-all',
                activeTab === item.id
                  ? 'bg-[#E50914] text-white'
                  : 'text-[#6B6B6B] hover:bg-[#1A1A1A] hover:text-white'
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
              {item.id === 'movies' && movies.length > 0 && (
                <span className="ml-auto text-xs bg-[#1A1A1A] px-2 py-0.5 rounded-full">
                  {movies.length}
                </span>
              )}
            </button>
          ))}

          <div className="h-px bg-[rgba(255,255,255,0.05)] my-3" />
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-[#1A1A1A]"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="fixed top-[72px] left-4 z-40 lg:hidden p-2 bg-[#1A1A1A] rounded-lg"
      >
        <LayoutGrid className="w-5 h-5 text-white" />
      </button>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="w-[240px] h-full bg-[#111111] p-4"
              onClick={(e: any) => e.stopPropagation()}
            >
              {TAB_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id as any); setMobileMenuOpen(false); }}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left font-medium mb-1',
                    activeTab === item.id
                      ? 'bg-[#E50914] text-white'
                      : 'text-[#6B6B6B] hover:bg-[#1A1A1A] hover:text-white'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </button>
              ))}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 mt-4"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 lg:ml-[240px] p-6 space-y-6">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'movies' && renderMovies()}
          {activeTab === 'bookings' && renderBookings()}
        </AnimatePresence>
      </main>

      {/* Add Movie Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-[#1A1A1A] rounded-2xl p-6 w-full max-w-xl max-h-[85vh] overflow-y-auto"
              onClick={(e: any) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Add New Movie</h2>
                <button onClick={() => setShowAddModal(false)}>
                  <X className="w-5 h-5 text-[#6B6B6B]" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[#6B6B6B] mb-1">Title *</label>
                  <input
                    type="text"
                    value={newMovie.title}
                    onChange={(e) => setNewMovie({ ...newMovie, title: e.target.value })}
                    className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[#6B6B6B] mb-1">Overview</label>
                  <textarea
                    value={newMovie.overview}
                    onChange={(e) => setNewMovie({ ...newMovie, overview: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-[#6B6B6B] mb-1">Poster URL</label>
                    <input
                      type="text"
                      value={newMovie.poster_url}
                      onChange={(e) => setNewMovie({ ...newMovie, poster_url: e.target.value })}
                      className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#6B6B6B] mb-1">Backdrop URL</label>
                    <input
                      type="text"
                      value={newMovie.backdrop_url}
                      onChange={(e) => setNewMovie({ ...newMovie, backdrop_url: e.target.value })}
                      className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-[#6B6B6B] mb-1">Genres</label>
                  <input
                    type="text"
                    value={newMovie.genres}
                    onChange={(e) => setNewMovie({ ...newMovie, genres: e.target.value })}
                    placeholder="Action, Adventure, Sci-Fi"
                    className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-[#6B6B6B] mb-1">Rating</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newMovie.rating}
                      onChange={(e) => setNewMovie({ ...newMovie, rating: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#6B6B6B] mb-1">Runtime</label>
                    <input
                      type="number"
                      value={newMovie.runtime}
                      onChange={(e) => setNewMovie({ ...newMovie, runtime: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#6B6B6B] mb-1">Release Date</label>
                    <input
                      type="text"
                      value={newMovie.release_date}
                      onChange={(e) => setNewMovie({ ...newMovie, release_date: e.target.value })}
                      placeholder="2024-01-15"
                      className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <Button onClick={handleAddMovie} className="w-full mt-6 gap-2" disabled={!newMovie.title.trim()}>
                <Save className="w-5 h-5" />
                Save Movie
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingMovie && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setEditingMovie(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              className="bg-[#1A1A1A] rounded-2xl p-6 w-full max-w-lg"
              onClick={(e: any) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Edit Movie</h2>
                <button onClick={() => setEditingMovie(null)}>
                  <X className="w-5 h-5 text-[#6B6B6B]" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[#6B6B6B] mb-1">Title</label>
                  <input
                    type="text"
                    value={editingMovie.title}
                    onChange={(e) => setEditingMovie({ ...editingMovie, title: e.target.value })}
                    className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[#6B6B6B] mb-1">Genres</label>
                  <input
                    type="text"
                    value={editingMovie.genres}
                    onChange={(e) => setEditingMovie({ ...editingMovie, genres: e.target.value })}
                    className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[#6B6B6B] mb-1">Poster URL</label>
                  <input
                    type="text"
                    value={editingMovie.poster_url}
                    onChange={(e) => setEditingMovie({ ...editingMovie, poster_url: e.target.value })}
                    className="w-full px-4 py-3 bg-[#141414] border border-[rgba(255,255,255,0.1)] rounded-lg text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>
              </div>
              <Button onClick={handleUpdateMovie} className="w-full mt-6 gap-2">
                <Save className="w-5 h-5" />
                Update Movie
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}