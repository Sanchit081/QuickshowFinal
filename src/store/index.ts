import { create } from 'zustand';
import { Movie } from '@/types/movie';
import { AuthUser } from '@/services/firebase/auth';

interface AppState {
  user: AuthUser | null;
  watchlist: number[];
  searchQuery: string;
  isSearchOpen: boolean;
  
  setUser: (user: AuthUser | null) => void;
  addToWatchlist: (movieId: number) => void;
  removeFromWatchlist: (movieId: number) => void;
  setSearchQuery: (query: string) => void;
  setSearchOpen: (isOpen: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  watchlist: [],
  searchQuery: '',
  isSearchOpen: false,

  setUser: (user) => set({ user }),
  
  addToWatchlist: (movieId) =>
    set((state) => ({
      watchlist: state.watchlist.includes(movieId)
        ? state.watchlist
        : [...state.watchlist, movieId],
    })),
    
  removeFromWatchlist: (movieId) =>
    set((state) => ({
      watchlist: state.watchlist.filter((id) => id !== movieId),
    })),
    
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchOpen: (isOpen) => set({ isSearchOpen: isOpen }),
}));

interface BookingState {
  selectedMovie: Movie | null;
  selectedDate: string | null;
  selectedTime: string | null;
  selectedSeats: { row: string; number: number; tier: string; price: number }[];
  
  setSelectedMovie: (movie: Movie | null) => void;
  setSelectedDate: (date: string | null) => void;
  setSelectedTime: (time: string | null) => void;
  addSeat: (seat: { row: string; number: number; tier: string; price: number }) => void;
  removeSeat: (row: string, number: number) => void;
  clearSeats: () => void;
  resetBooking: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  selectedMovie: null,
  selectedDate: null,
  selectedTime: null,
  selectedSeats: [],

  setSelectedMovie: (movie) => set({ selectedMovie: movie }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  setSelectedTime: (time) => set({ selectedTime: time }),
  
  addSeat: (seat) =>
    set((state) => {
      const exists = state.selectedSeats.some(
        (s) => s.row === seat.row && s.number === seat.number
      );
      if (exists) return state;
      return { selectedSeats: [...state.selectedSeats, seat] };
    }),
    
  removeSeat: (row, number) =>
    set((state) => ({
      selectedSeats: state.selectedSeats.filter(
        (s) => !(s.row === row && s.number === number)
      ),
    })),
    
  clearSeats: () => set({ selectedSeats: [] }),
  resetBooking: () =>
    set({
      selectedMovie: null,
      selectedDate: null,
      selectedTime: null,
      selectedSeats: [],
    }),
}));