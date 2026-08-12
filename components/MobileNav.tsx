'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Home, LayoutDashboard, Repeat, LogIn, UserPlus, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from './ThemeToogle';

const links = [
  { href: '/', label: 'Explore', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, auth: true },
  { href: '/swaps', label: 'My Swaps', icon: Repeat, auth: true },
];

export default function MobileNav() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    router.push('/');
  };

  return (
    <div className="md:hidden">
      <div className="fixed top-0 inset-x-0 h-14 flex items-center justify-between px-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-50">
        <Link href="/" className="text-lg font-bold">
          Skill<span className="text-emerald-500">Swap</span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/50 z-[60]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed right-0 top-0 h-screen w-64 bg-white dark:bg-slate-900 z-[70] p-6 flex flex-col"
            >
              <button onClick={() => setOpen(false)} className="self-end mb-6" aria-label="Close menu">
                <X size={22} />
              </button>

              <nav className="flex flex-col gap-2 flex-1">
                {links.map((link) => {
                  if (link.auth && !user) return null;
                  const Icon = link.icon;
                  const active = pathname === link.href;
                  return (
                    <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
                      <div
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                          active ? 'bg-emerald-500 text-slate-950' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Icon size={16} />
                        {link.label}
                      </div>
                    </Link>
                  );
                })}
              </nav>

              {!loading && user && (
                <div className="flex flex-col items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-sm font-medium">{user.name}</p>
                  <button onClick={handleLogout} className="flex items-center gap-2 text-xs text-slate-500 hover:text-red-500 transition">
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              )}

              {!loading && !user && (
                <div className="flex flex-col gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <Link href="/login" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300">
                    <LogIn size={16} /> Login
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium bg-emerald-500 text-slate-950">
                    <UserPlus size={16} /> Get Started
                  </Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}