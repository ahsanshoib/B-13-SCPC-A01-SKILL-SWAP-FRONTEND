'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, LayoutDashboard, Repeat, LogIn, UserPlus, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from './ThemeToogle';

const links = [
  { href: '/', label: 'Explore', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, auth: true },
  { href: '/swaps', label: 'My Swaps', icon: Repeat, auth: true },
];

export default function Sidebar() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 flex flex-col items-center bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 py-8 px-4 z-50">
      <Link href="/" className="text-2xl font-bold mb-10 text-center">
        Skill<span className="text-emerald-500">Swap</span>
      </Link>

      <nav className="flex flex-col gap-2 w-full items-center flex-1">
        {links.map((link) => {
          if (link.auth && !user) return null;
          const Icon = link.icon;
          const active = pathname === link.href;
          return (
            <Link key={link.href} href={link.href} className="w-full">
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={16} />
                {link.label}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="w-full flex flex-col items-center gap-4 mt-6">
        <ThemeToggle />

        {!loading && user && (
          <div className="flex flex-col items-center gap-3 w-full">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 font-bold text-lg">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <p className="text-sm font-medium text-center">{user.name}</p>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-xs text-slate-500 hover:text-red-500 transition"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        )}

        {!loading && !user && (
          <div className="flex flex-col gap-2 w-full">
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 w-full py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <LogIn size={16} /> Login
            </Link>
            <Link
              href="/register"
              className="flex items-center justify-center gap-2 w-full py-2 rounded-lg text-sm font-medium bg-emerald-500 text-slate-950 transition"
            >
              <UserPlus size={16} /> Get Started
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}