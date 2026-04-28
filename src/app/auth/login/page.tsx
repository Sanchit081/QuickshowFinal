'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Film, Mail, Lock, LogIn, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = '123456';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }

    setIsLoading(true);

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      localStorage.setItem('adminUser', JSON.stringify({ email, isAdmin: true, loginAt: Date.now() }));
      setTimeout(() => router.push('/admin'), 1000);
    } else {
      localStorage.setItem('userProfile', JSON.stringify({ email, loginAt: Date.now() }));
      setTimeout(() => router.push('/dashboard'), 1000);
    }
  };

  const handleQuickLogin = (isAdmin: boolean) => {
    setEmail(isAdmin ? ADMIN_EMAIL : 'user@example.com');
    setPassword(isAdmin ? ADMIN_PASSWORD : 'password123');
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
              <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
              <p className="text-[#6B6B6B]">Sign in to continue to QuickShow</p>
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
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-[#A3A3A3]">Password</label>
                  <Link href="/auth/forgot-password" className="text-sm text-[#E50914] hover:underline">
                    Forgot?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B6B6B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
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

              <Button type="submit" className="w-full h-14 text-base font-semibold gap-3" size="lg" loading={isLoading}>
                {!isLoading && <LogIn className="w-5 h-5" />}
                Sign In
              </Button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[rgba(255,255,255,0.08)]" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 bg-[#0F0F0F] text-xs text-[#4A4A4A] uppercase tracking-widest">or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleQuickLogin(true)}
                className="flex items-center justify-center gap-3 h-14 rounded-xl bg-[#1A1A1A] hover:bg-[#252525] border border-[rgba(255,255,255,0.08)] transition-all hover:border-yellow-500/30 group"
              >
                <div className="w-3 h-3 rounded-full bg-yellow-500 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-white">Admin Demo</span>
              </button>
              <button
                onClick={() => handleQuickLogin(false)}
                className="flex items-center justify-center gap-3 h-14 rounded-xl bg-[#1A1A1A] hover:bg-[#252525] border border-[rgba(255,255,255,0.08)] transition-all hover:border-green-500/30 group"
              >
                <div className="w-3 h-3 rounded-full bg-green-500 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-white">User Demo</span>
              </button>
            </div>

            <p className="text-center text-[#6B6B6B] mt-8">
              Don&apos;t have an account?{' '}
              <Link href="/auth/signup" className="text-[#E50914] hover:underline font-semibold">
                Sign up free
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}