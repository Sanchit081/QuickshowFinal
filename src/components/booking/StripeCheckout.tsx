'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Lock, Check, AlertCircle, Loader2, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn, formatCurrency } from '@/utils/format';

interface StripeCheckoutProps {
  amount: number;
  movieTitle: string;
  seats: { row: string; number: number; tier: string; price: number }[];
  onSuccess?: (sessionId: string) => void;
  onCancel?: () => void;
}

export function StripeCheckout({ 
  amount, 
  movieTitle, 
  seats, 
  onSuccess, 
  onCancel 
}: StripeCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentStep, setPaymentStep] = useState<'summary' | 'processing' | 'success'>('summary');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const handlePayment = async () => {
    if (!cardNumber || !expiry || !cvc) {
      setError('Please fill all card details');
      return;
    }

    setIsLoading(true);
    setError('');
    setPaymentStep('processing');

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          movieTitle,
          seats,
          amount: Math.round(amount),
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Simulate payment processing (in production, use Stripe Elements)
      await new Promise(resolve => setTimeout(resolve, 2000));

      setPaymentStep('success');
      onSuccess?.(data.sessionId);
    } catch (err: any) {
      setError(err.message || 'Payment failed');
      setPaymentStep('summary');
    } finally {
      setIsLoading(false);
    }
  };

  // Success State
  if (paymentStep === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#141414] rounded-2xl p-8 border border-green-500/20 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6"
        >
          <Check className="w-10 h-10 text-green-500" />
        </motion.div>
        <h3 className="text-2xl font-bold text-white mb-2">Payment Successful!</h3>
        <p className="text-[#6B6B6B] mb-6">Your tickets have been booked</p>
        
        <div className="bg-[#1A1A1A] rounded-lg p-4 text-left">
          <p className="text-sm text-[#6B6B6B] mb-2">Booking Details</p>
          <p className="text-white font-medium">{movieTitle}</p>
          <p className="text-[#A3A3A3] text-sm">
            Seats: {seats?.map((s) => `${s.row}${s.number}`).join(', ')}
          </p>
          <p className="text-green-400 font-bold mt-2">{formatCurrency(amount)}</p>
        </div>
      </motion.div>
    );
  }

  // Processing State
  if (paymentStep === 'processing') {
    return (
      <div className="bg-[#141414] rounded-2xl p-8 border border-[rgba(255,255,255,0.06)]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-12 h-12 mx-auto mb-4"
        >
          <Loader2 className="w-10 h-10 text-[#E50914]" />
        </motion.div>
        <p className="text-white font-medium text-center mb-2">Processing Payment...</p>
        <p className="text-sm text-[#6B6B6B] text-center">Please don't close this page</p>
      </div>
    );
  }

  // Order Summary
  return (
    <div className="space-y-4">
      <div className="bg-[#141414] rounded-2xl p-6 border border-[rgba(255,255,255,0.06)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Order Summary</h3>
          <div className="flex items-center gap-1 text-green-400">
            <Lock className="w-4 h-4" />
            <span className="text-xs">Secure</span>
          </div>
        </div>

        <div className="space-y-3 pb-4 border-b border-[rgba(255,255,255,0.06)]">
          <div className="flex justify-between">
            <span className="text-[#6B6B6B]">Movie</span>
            <span className="text-white">{movieTitle}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B6B6B]">Seats</span>
            <span className="text-white">
              {seats?.map((s) => `${s.row}${s.number}`).join(', ') || '-'}
            </span>
          </div>
        </div>

        <div className="flex justify-between pt-4">
          <span className="text-white font-medium">Total</span>
          <span className="text-xl font-bold text-white">{formatCurrency(amount)}</span>
        </div>
      </div>

      {/* Card Input */}
      <div className="bg-[#141414] rounded-2xl p-6 border border-[rgba(255,255,255,0.06)]">
        <h3 className="text-lg font-semibold text-white mb-4">Card Details</h3>
        
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20"
          >
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-400">{error}</p>
          </motion.div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-[#6B6B6B] mb-1">Card Number</label>
            <input
              type="text"
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value.replace(/\s/g, '').slice(0, 16))}
              className="w-full px-4 py-3 bg-[#1A1A1A] border border-[rgba(255,255,255,0.1)] rounded-lg text-white placeholder:text-[#4A4A4A] focus:border-[#E50914] focus:outline-none"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[#6B6B6B] mb-1">Expiry</label>
              <input
                type="text"
                placeholder="MM/YY"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-full px-4 py-3 bg-[#1A1A1A] border border-[rgba(255,255,255,0.1)] rounded-lg text-white placeholder:text-[#4A4A4A] focus:border-[#E50914] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-[#6B6B6B] mb-1">CVC</label>
              <input
                type="text"
                placeholder="123"
                value={cvc}
                onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                className="w-full px-4 py-3 bg-[#1A1A1A] border border-[rgba(255,255,255,0.1)] rounded-lg text-white placeholder:text-[#4A4A4A] focus:border-[#E50914] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <Button
          onClick={handlePayment}
          loading={isLoading}
          size="lg"
          className="w-full mt-6 gap-2"
        >
          <CreditCard className="w-5 h-5" />
          Pay {formatCurrency(amount)}
        </Button>

        <p className="text-xs text-center text-[#4A4A4A] mt-4">
          Test: 4242 4242 4242 4242 | Any future date | Any CVC
        </p>
      </div>
    </div>
  );
}

export default StripeCheckout;