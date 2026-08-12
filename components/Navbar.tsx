'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-white tracking-tight">
          Skill<span className="text-emerald-400">Swap</span>
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link href="/" className="text-slate-300 hover:text-white transition">
            Explore
          </Link>

          {!loading && user && (
            <>
              <Link href="/dashboard" className="text-slate-300 hover:text-white transition">
                Dashboard
              </Link>
              <Link href="/swaps" className="text-slate-300 hover:text-white transition">
                My Swaps
              </Link>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">{user.name}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-white transition"
              >
                Logout
              </button>
            </>
          )}

          {!loading && !user && (
            <>
              <Link href="/login" className="text-slate-300 hover:text-white transition">
                Login
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}