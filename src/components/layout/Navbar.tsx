'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Menu, 
  X, 
  Film, 
  Home, 
  Ticket, 
  Heart,
  Shield,
  StickyNote
} from 'lucide-react';
import { cn } from '@/utils/format';

interface NavbarProps {
  user?: {
    uid: string;
    displayName: string | null;
    photoURL: string | null;
  } | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const adminUser = localStorage.getItem('adminUser');
    if (adminUser) {
      setIsAdmin(true);
    }
  }, []);

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/search', label: 'Search', icon: Search },
    { href: '/dashboard', label: 'My List', icon: Heart },
    { href: '/dashboard/bookings', label: 'Bookings', icon: Ticket },
  ];

  if (isAdmin) {
    navLinks.push({ href: '/admin', label: 'Admin', icon: Shield });
  }

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 h-[64px] transition-all duration-300',
        isScrolled 
          ? 'bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-[rgba(255,255,255,0.05)]' 
          : 'bg-[#0A0A0A]/90'
      )}
    >
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        {/* Logo - Left */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <Film className="w-8 h-8 text-[#E50914]" />
          <span className="text-xl font-bold text-white font-[Poppins] hidden sm:block">
            QuickShow
          </span>
        </Link>

        {/* Desktop Nav - Center */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-lg transition-all',
                pathname === link.href
                  ? 'text-white bg-[rgba(255,255,255,0.15)]'
                  : 'text-[#A3A3A3] hover:text-white hover:bg-[rgba(255,255,255,0.08)]'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Section - Search + Login */}
        <div className="flex items-center gap-3">
          <Link href="/search" className="flex-shrink-0">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm',
                'bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)]',
                isSearchFocused && 'border-[#E50914]'
              )}
            >
              <Search className="w-4 h-4 text-[#6B6B6B]" />
              <input
                type="text"
                placeholder="Search"
                className="w-16 lg:w-24 bg-transparent text-white placeholder:text-[#6B6B6B] focus:outline-none"
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
              />
            </motion.div>
          </Link>

          <Link href="/auth/login" className="flex-shrink-0">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-1.5 bg-[#E50914] hover:bg-[#B20710] text-white text-sm font-medium rounded-lg transition-colors"
            >
              Sign In
            </motion.button>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Menu className="w-6 h-6 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden absolute top-full left-0 right-0 bg-[#0A0A0A] border-t border-[rgba(255,255,255,0.05)] overflow-hidden"
          >
            <nav className="flex flex-col p-4 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg',
                    pathname === link.href
                      ? 'text-white bg-[rgba(255,255,255,0.15)]'
                      : 'text-[#A3A3A3]'
                  )}
                >
                  <link.icon className="w-5 h-5" />
                  {link.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}