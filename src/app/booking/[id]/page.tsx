'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, Calendar, Clock, Armchair, Ticket, Check, 
  CreditCard, Lock, AlertCircle, Loader2, Sparkles, Download,
  CheckCircle2
} from 'lucide-react';
import { MovieDetails } from '@/types/movie';
import { fetchMovieDetails } from '@/services/tmdb/api';
import { getImageUrl } from '@/services/tmdb/api';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { 
  SEAT_ROWS, SEATS_PER_ROW, SEAT_PRICES, ROW_TIERS, SHOWTIMES 
} from '@/types/booking';
import { cn, formatCurrency, formatDate } from '@/utils/format';

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const movieId = Number(params.id);

  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<{ row: string; number: number; tier: string; price: number }[]>([]);
  const [bookedSeatsMap, setBookedSeatsMap] = useState<Record<string, string[]>>({});
  
  const [step, setStep] = useState<'seats' | 'payment' | 'processing' | 'success'>('seats');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [bookingId, setBookingId] = useState('');

  const loadMovie = async () => {
    const data = await fetchMovieDetails(movieId);
    setMovie(data);
    loadBookedSeats();
    setIsLoading(false);
  };

  const loadBookedSeats = () => {
    const allBookings = JSON.parse(localStorage.getItem('allBookings') || '[]');
    const map: Record<string, string[]> = {};
    allBookings.forEach((booking: any) => {
      const key = `${booking.movieId}-${booking.showDate}-${booking.showTime}`;
      if (!map[key]) map[key] = [];
      booking.seats.forEach((s: any) => map[key].push(`${s.row}${s.number}`));
    });
    setBookedSeatsMap(map);
  };

  const getBookedSeats = () => {
    if (!selectedDate || !selectedTime) return [];
    const key = `${movieId}-${selectedDate}-${selectedTime}`;
    return bookedSeatsMap[key] || [];
  };

  useEffect(() => {
    const init = async () => {
      const data = await fetchMovieDetails(movieId);
      setMovie(data);
      loadBookedSeats();
      setIsLoading(false);
    };
    init();
  }, [movieId]);

  if (isLoading || !movie) {
    return (
      <div className="min-h-screen pt-[64px]">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-[500px] w-full mt-4" />
      </div>
    );
  }

  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return {
      date: date.toISOString().split('T')[0],
      display: date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
    };
  });

  const toggleSeat = (row: string, seatNumber: number) => {
    const bookedForThisShow = getBookedSeats();
    const seatKey = `${row}${seatNumber}`;
    
    if (bookedForThisShow.includes(seatKey)) {
      return;
    }
    
    const tier = ROW_TIERS[row];
    const price = SEAT_PRICES[tier];
    const exists = selectedSeats.find((s) => s.row === row && s.number === seatNumber);
    if (exists) {
      setSelectedSeats(selectedSeats.filter((s) => !(s.row === row && s.number === seatNumber)));
    } else {
      setSelectedSeats([...selectedSeats, { row, number: seatNumber, tier, price }]);
    }
  };

  const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  const handlePayment = async () => {
    if (!cardNumber || !expiry || !cvc) {
      setPaymentError('Please fill all card details');
      return;
    }
    if (cardNumber.length < 16) {
      setPaymentError('Invalid card number');
      return;
    }
    if (expiry.length < 4) {
      setPaymentError('Invalid expiry');
      return;
    }
    if (cvc.length < 3) {
      setPaymentError('Invalid CVC');
      return;
    }

    setPaymentError('');
    setStep('processing');

    await new Promise((r) => setTimeout(r, 2500));

    const newId = `QS-${Date.now().toString(36).toUpperCase()}`;
    setBookingId(newId);

    const bookingData = {
      bookingId: newId,
      movieId,
      movieTitle: movie.title,
      moviePoster: movie.poster_path,
      showDate: selectedDate,
      showTime: selectedTime,
      seats: selectedSeats,
      totalPrice,
      date: new Date().toISOString().split('T')[0],
    };

    const existingAllBookings = JSON.parse(localStorage.getItem('allBookings') || '[]');
    existingAllBookings.unshift(bookingData);
    localStorage.setItem('allBookings', JSON.stringify(existingAllBookings));
    localStorage.setItem('recentBooking', JSON.stringify(bookingData));

    setStep('success');
  };

  if (step === 'success') {
    const qrData = `QS:${bookingId}:${movie.title}:${selectedDate}:${selectedTime}:${selectedSeats.map((s) => `${s.row}${s.number}`).join(',')}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;

    const handleDownload = () => {
      window.print();
    };

    return (
      <div className="min-h-screen pt-[64px] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl overflow-hidden max-w-lg w-full text-center print-ticket"
          id="ticket-content"
        >
          <div className="bg-gradient-to-r from-[#E50914] to-purple-600 p-6 text-center">
            <h2 className="text-white font-bold text-xl">QuickShow</h2>
            <p className="text-white/80 text-sm">E-Ticket</p>
          </div>

          <div className="p-6 bg-white">
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{movie.title}</h3>
            <div className="flex items-center justify-center gap-3 text-gray-600 text-sm mb-4">
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{selectedDate}</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{selectedTime}</span>
            </div>

            <div className="flex justify-center mb-4">
              <img src={qrCodeUrl} alt="Ticket QR" className="w-36 h-36" />
            </div>

            <div className="bg-gray-100 rounded-xl p-4 text-left">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Booking ID</span>
                <span className="font-mono font-semibold">{bookingId}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Seats</span>
                <span className="font-semibold text-gray-900">{selectedSeats.map((s) => `${s.row}${s.number}`).join(', ')}</span>
              </div>
              <div className="flex justify-between text-sm border-t pt-2">
                <span className="text-gray-600">Total Paid</span>
                <span className="font-bold text-green-600">{formatCurrency(totalPrice)}</span>
              </div>
            </div>

            <p className="text-xs text-gray-500 text-center mt-4">Show this QR code at the theater entrance</p>
          </div>

          <div className="p-4 bg-gray-50 border-t flex gap-3 print:hidden">
            <Button onClick={handleDownload} className="flex-1 gap-2">
              <Download className="w-5 h-5" />
              Download Ticket
            </Button>
            <Button variant="secondary" onClick={() => router.push('/dashboard')} className="flex-1">
              View All
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (step === 'processing') {
    return (
      <div className="min-h-screen pt-[64px] flex items-center justify-center p-4">
        <div className="bg-[#141414] rounded-2xl p-8 max-w-md w-full text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-16 h-16 mx-auto mb-4">
            <Loader2 className="w-12 h-12 text-[#E50914] mx-auto" />
          </motion.div>
          <h2 className="text-xl font-bold text-white mb-2">Processing Payment...</h2>
          <p className="text-[#6B6B6B]">Connecting to payment gateway</p>
        </div>
      </div>
    );
  }

  if (step === 'payment') {
    return (
      <div className="min-h-screen pt-[64px] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-[#1A1A1A] rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.1)]">
            <div className="bg-gradient-to-r from-[#635BFF] to-[#8B85FF] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-white" />
                  <span className="font-semibold text-white">Pay with Card</span>
                </div>
                <div className="flex items-center gap-1">
                  <Lock className="w-3 h-3 text-white/80" />
                  <span className="text-xs text-white/80">Secured by Stripe</span>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="bg-[#0F0F0F] rounded-xl p-4 mb-6">
                <div className="flex items-center gap-3 mb-3">
                  <Ticket className="w-5 h-5 text-[#635BFF]" />
                  <span className="font-medium text-white">Order Summary</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#6B6B6B]">{movie.title}</span>
                    <span className="text-white">{selectedSeats.length} seats</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B6B6B]">{selectedDate} at {selectedTime}</span>
                    <span className="text-white">{selectedSeats.map((s) => s.row + s.number).join(', ')}</span>
                  </div>
                  <div className="border-t border-[rgba(255,255,255,0.1)] pt-2 flex justify-between">
                    <span className="text-white font-medium">Total</span>
                    <span className="text-white font-bold">{formatCurrency(totalPrice)}</span>
                  </div>
                </div>
              </div>

              {paymentError && (
                <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <p className="text-sm text-red-400">{paymentError}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-[#6B6B6B] mb-2 uppercase tracking-wide">Card Information</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded bg-gradient-to-r from-[#635BFF] to-[#8B85FF] flex items-center justify-center z-10">
                      <CreditCard className="w-4 h-4 text-white" />
                    </div>
                    <input
                      type="text"
                      placeholder="1234 1234 1234 1234"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                      className="w-full h-14 pl-14 pr-4 bg-[#0F0F0F] border border-[rgba(255,255,255,0.1)] rounded-lg text-white placeholder:text-[#4A4A4A] focus:border-[#635BFF] focus:outline-none font-mono text-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#6B6B6B] mb-2 uppercase tracking-wide">Expiration</label>
                    <input
                      type="text"
                      placeholder="MM / YY"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      className="w-full h-14 px-4 bg-[#0F0F0F] border border-[rgba(255,255,255,0.1)] rounded-lg text-white placeholder:text-[#4A4A4A] focus:border-[#635BFF] focus:outline-none font-mono text-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6B6B] mb-2 uppercase tracking-wide">CVC</label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="123"
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                        className="w-full h-14 px-4 pr-10 bg-[#0F0F0F] border border-[rgba(255,255,255,0.1)] rounded-lg text-white placeholder:text-[#4A4A4A] focus:border-[#635BFF] focus:outline-none font-mono text-lg"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <svg className="w-8 h-5" viewBox="0 0 32 20" fill="none">
                          <rect width="32" height="20" rx="2" fill="#1A1F71"/>
                          <circle cx="12" cy="10" r="4" fill="#F9A825"/>
                          <circle cx="20" cy="10" r="4" fill="#F9A825"/>
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handlePayment}
                className="w-full h-14 mt-6 bg-gradient-to-r from-[#635BFF] to-[#8B85FF] hover:from-[#5248E0] hover:to-[#7A74F0] text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all"
              >
                <span>Pay {formatCurrency(totalPrice)}</span>
              </button>

              <div className="flex items-center justify-center gap-2 mt-4 text-[#6B6B6B]">
                <Lock className="w-3 h-3" />
                <span className="text-xs">Payments secured by Stripe</span>
              </div>

              <button 
                onClick={() => setStep('seats')} 
                className="w-full text-center text-sm text-[#6B6B6B] mt-4 hover:text-white"
              >
                ← Back to seat selection
              </button>

              <p className="text-xs text-center text-[#4A4A4A] mt-4">Test: Use 4242 4242 4242 4242</p>
            </div>
</div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-[64px]">
      <div className="bg-[#141414]">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-[#A3A3A3] hover:text-white p-4 md:p-6">
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
      </div>

      <div className="px-4 md:px-8 pb-8">
        <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1">
            <div className="bg-[#141414] rounded-xl p-4 mb-6">
              <div className="flex gap-4">
                {movie.poster_path && (
                  <img src={getImageUrl(movie.poster_path, 'w185')} alt={movie.title} className="w-24 md:w-32 rounded-lg" />
                )}
                <div>
                  <h1 className="text-xl md:text-2xl font-bold text-white font-[Poppins] mb-2">{movie.title}</h1>
                  <p className="text-[#A3A3A3] text-sm mb-2">{movie.genres?.map((g) => g.name).join(' • ')}</p>
                  <div className="flex items-center gap-2 text-[#6B6B6B]">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">{movie.runtime} mins</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#141414] rounded-xl p-4 mb-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Select Date
              </h2>
              <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                {dates.map((d) => (
                  <button
                    key={d.date}
                    onClick={() => { setSelectedDate(d.date); loadBookedSeats(); }}
                    className={cn(
                      'p-3 rounded-lg text-center transition-all',
                      selectedDate === d.date
                        ? 'bg-[#E50914] text-white'
                        : 'bg-[#1F1F1F] text-[#A3A3A3] hover:bg-[#262626]'
                    )}
                  >
                    <span className="block text-xs">{d.display}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedDate && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#141414] rounded-xl p-4 mb-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Select Time
                </h2>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                  {SHOWTIMES.map((time) => (
                    <button
                      key={time}
                      onClick={() => { setSelectedTime(time); loadBookedSeats(); }}
                      className={cn(
                        'p-3 rounded-lg text-center transition-all',
                        selectedTime === time
                          ? 'bg-[#E50914] text-white'
                          : 'bg-[#1F1F1F] text-[#A3A3A3] hover:bg-[#262626]'
                      )}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {selectedDate && selectedTime && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#141414] rounded-xl p-4">
                <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                  <Armchair className="w-5 h-5" />
                  Select Seats
                </h2>
                <p className="text-sm text-[#6B6B6B] mb-4">Click seats to select</p>

                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#22C55E]" /><span className="text-xs text-[#A3A3A3]">Available</span></div>
                  <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#E50914]" /><span className="text-xs text-[#A3A3A3]">Selected</span></div>
                  <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#3A3A3A]" /><span className="text-xs text-[#A3A3A3]">Booked</span></div>
                </div>

                <div className="flex items-center justify-center gap-1 mb-4">
                  <div className="w-full max-w-md h-8 bg-gradient-to-b from-[#E50914]/20 to-transparent rounded-t-lg" />
                </div>

                <div className="space-y-2">
                  {SEAT_ROWS.map((row) => (
                    <div key={row} className="flex items-center justify-center gap-1">
                      <span className="w-6 text-sm text-[#6B6B6B]">{row}</span>
                      {Array.from({ length: SEATS_PER_ROW }, (_, i) => i + 1).map((seatNumber) => {
                        const isSelected = selectedSeats.some((s) => s.row === row && s.number === seatNumber);
                        const bookedForThisShow = getBookedSeats();
                        const isBooked = bookedForThisShow.includes(`${row}${seatNumber}`);
                        const tier = ROW_TIERS[row];
                        return (
                          <button
                            key={seatNumber}
                            onClick={() => toggleSeat(row, seatNumber)}
                            disabled={isBooked}
                            title={isBooked ? 'Already booked' : undefined}
                            className={cn(
                              'w-8 h-8 rounded-t-md text-xs font-medium transition-all',
                              isSelected
                                ? 'bg-[#E50914] text-white'
                                : isBooked
                                ? 'bg-[#3A3A3A] text-[#6B6B6B] cursor-not-allowed opacity-50'
                                : tier === 'vip'
                                ? 'bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/40'
                                : tier === 'premium'
                                ? 'bg-purple-500/20 text-purple-500 hover:bg-purple-500/40'
                                : 'bg-[#22C55E]/20 text-[#22C55E] hover:bg-[#22C55E]/40'
                            )}
                          >
                            {seatNumber}
                          </button>
                        );
                      })}
                      <span className="w-6 text-sm text-[#6B6B6B]">{row}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-[rgba(255,255,255,0.1)]">
                  <div className="flex items-center gap-1 text-yellow-500"><span className="w-3 h-3 rounded bg-yellow-500" /><span className="text-xs">VIP {formatCurrency(SEAT_PRICES.vip)}</span></div>
                  <div className="flex items-center gap-1 text-purple-500"><span className="w-3 h-3 rounded bg-purple-500" /><span className="text-xs">Premium {formatCurrency(SEAT_PRICES.premium)}</span></div>
                  <div className="flex items-center gap-1 text-[#22C55E]"><span className="w-3 h-3 rounded bg-[#22C55E]" /><span className="text-xs">Standard {formatCurrency(SEAT_PRICES.standard)}</span></div>
                </div>
              </motion.div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:w-[350px]">
            <div className="bg-[#141414] rounded-xl p-4 sticky top-24">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Ticket className="w-5 h-5" />
                Summary
              </h2>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B6B6B]">Movie</span>
                  <span className="text-white truncate max-w-[150px]">{movie.title}</span>
                </div>
                {selectedDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#6B6B6B]">Date</span>
                    <span className="text-white">{dates.find((d) => d.date === selectedDate)?.display}</span>
                  </div>
                )}
                {selectedTime && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#6B6B6B]">Time</span>
                    <span className="text-white">{selectedTime}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B6B6B]">Seats</span>
                  <span className="text-white">{selectedSeats.length > 0 ? selectedSeats.map((s) => `${s.row}${s.number}`).join(', ') : 'None'}</span>
                </div>
              </div>

              {selectedSeats.length > 0 && (
                <div className="border-t border-[rgba(255,255,255,0.1)] pt-3 mb-4">
                  {selectedSeats.map((seat) => (
                    <div key={`${seat.row}${seat.number}`} className="flex justify-between text-sm py-1">
                      <span className="text-[#6B6B6B]">{seat.row}{seat.number} ({seat.tier})</span>
                      <span className="text-white">{formatCurrency(seat.price)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-[rgba(255,255,255,0.1)] pt-3">
                <div className="flex justify-between">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-white font-semibold text-xl">{formatCurrency(totalPrice)}</span>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full mt-4 gap-2"
                disabled={!selectedDate || !selectedTime || selectedSeats.length === 0}
                onClick={() => setStep('payment')}
              >
                <CreditCard className="w-5 h-5" />
                Proceed to Payment
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}