'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Film, Mail, Lock, User, UserPlus, AlertCircle, Eye, EyeOff, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/format';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    localStorage.setItem('userProfile', JSON.stringify({ name, email, createdAt: Date.now() }));
    setTimeout(() => router.push('/dashboard'), 1200);
  };

  return (
    <div className="min-h-screen pt-[64px] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="relative overflow-hidden rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[#0F0F0F]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#E50914]/5 via-transparent to-purple-500/5" />
          
          <div className="relative p-8 md:p-10">
            <div className="text-center mb-8">
              <Link href="/" className="inline-flex items-center gap-2 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E50914] to-red-700 flex items-center justify-center shadow-lg shadow-red-500/20">
                  <Film className="w-8 h-8 text-white" />
                </div>
              </Link>
              <h1 className="text-3xl font-bold text-white mb-2">Get Started</h1>
              <p className="text-[#6B6B6B]">Create your account to start booking</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 p-4 mb-6 rounded-xl bg-red-500/10 border border-red-500/20"
              >
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#A3A3A3] mb-2">Full name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B6B6B]" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-14 pl-12 pr-4 bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] rounded-xl text-white placeholder:text-[#4A4A4A] focus:border-[#E50914] focus:outline-none transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A3A3A3] mb-2">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B6B6B]" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-14 pl-12 pr-4 bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] rounded-xl text-white placeholder:text-[#4A4A4A] focus:border-[#E50914] focus:outline-none transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A3A3A3] mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B6B6B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-14 pl-12 pr-12 bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] rounded-xl text-white placeholder:text-[#4A4A4A] focus:border-[#E50914] focus:outline-none transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A3A3A3] mb-2">Confirm password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B6B6B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-14 pl-12 pr-4 bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] rounded-xl text-white placeholder:text-[#4A4A4A] focus:border-[#E50914] focus:outline-none transition-colors"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full h-14 text-base font-semibold gap-3" size="lg" loading={isLoading}>
                {!isLoading && <UserPlus className="w-5 h-5" />}
                Create Account
              </Button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[rgba(255,255,255,0.08)]" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 bg-[#0F0F0F] text-xs text-[#4A4A4A] uppercase tracking-widest">or</span>
              </div>
            </div>

            <Button
              type="button"
              className="w-full h-14 text-base font-medium gap-3"
              variant="secondary"
              onClick={() => { setIsLoading(true); setTimeout(() => router.push('/dashboard'), 800); }}
            >
              <Sparkles className="w-5 h-5 text-yellow-400" />
              Continue with Google
            </Button>

            <p className="text-center text-[#6B6B6B] mt-8">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-[#E50914] hover:underline font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}