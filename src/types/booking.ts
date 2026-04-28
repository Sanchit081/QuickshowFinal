export interface Seat {
  id: string;
  row: string;
  number: number;
  tier: 'vip' | 'premium' | 'standard';
  price: number;
  status: 'available' | 'selected' | 'occupied';
}

export interface Showtime {
  id: string;
  time: string;
  date: string;
}

export interface BookingSeat {
  row: string;
  number: number;
  tier: string;
  price: number;
}

export interface Booking {
  _id?: string;
  bookingId: string;
  userId: string;
  movieId: number;
  movieTitle: string;
  moviePoster: string;
  showDate: string;
  showTime: string;
  seats: BookingSeat[];
  totalPrice: number;
  status: 'confirmed' | 'cancelled' | 'completed';
  qrCode: string;
  createdAt: Date;
}

export interface CreateBookingPayload {
  userId: string;
  movieId: number;
  movieTitle: string;
  moviePoster: string;
  showDate: string;
  showTime: string;
  seats: BookingSeat[];
  totalPrice: number;
}

export const SEAT_PRICES: Record<string, number> = {
  vip: 500,
  premium: 350,
  standard: 200,
};

export const ROW_TIERS: Record<string, string> = {
  A: 'vip',
  B: 'vip',
  C: 'vip',
  D: 'vip',
  E: 'premium',
  F: 'premium',
  G: 'premium',
  H: 'premium',
  I: 'standard',
  J: 'standard',
};

export const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
export const SEATS_PER_ROW = 12;
export const SHOWTIMES = ['10:00 AM', '1:00 PM', '4:00 PM', '7:00 PM', '10:00 PM'];