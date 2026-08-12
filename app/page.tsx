'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { apiRequest } from '@/lib/api';
import { Skill, User } from '@/types';
import Pagination from '@/components/Pagination';
import PageTransition from '@/components/PageTransition';

interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function HomePage() {
  const [tab, setTab] = useState<'skills' | 'users'>('skills');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [tab, search]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (tab === 'skills') {
          const res = await apiRequest<{ data: Skill[]; meta: Meta }>(
            `/skills?search=${encodeURIComponent(search)}&page=${page}&limit=10`,
            { auth: false }
          );
          setSkills(res.data);
          setMeta(res.meta);
        } else {
          const res = await apiRequest<{ data: User[]; meta: Meta }>(
            `/users?skill=${encodeURIComponent(search)}&page=${page}&limit=10`,
            { auth: false }
          );
          setUsers(res.data);
          setMeta(res.meta);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    const debounce = setTimeout(load, 300);
    return () => clearTimeout(debounce);
  }, [tab, search, page]);

  return (
    <PageTransition>
      <section className="py-12">
        <h1 className="text-4xl font-bold mb-4">
          Learn a skill. Teach a skill. <span className="text-emerald-500">Swap knowledge.</span>
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          Find people who can teach what you want to learn, and offer what you already know in return.
        </p>
      </section>

      <div className="flex items-center justify-center gap-3 mb-8 flex-wrap">
        <button
          onClick={() => setTab('skills')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
            tab === 'skills' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Browse Skills
        </button>
        <button
          onClick={() => setTab('users')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
            tab === 'users' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Browse People
        </button>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={tab === 'skills' ? 'Search skills...' : 'Filter by skill...'}
          className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-sm w-64 text-center focus:outline-none focus:border-emerald-500"
        />
      </div>

      {loading && <p className="text-slate-500">Loading...</p>}

      {!loading && tab === 'skills' && (
        <div className="grid grid-cols-5 gap-4">
          {skills.map((skill, i) => (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ y: -4 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center"
            >
              <h3 className="font-semibold">{skill.name}</h3>
              {skill.category && <span className="text-xs text-emerald-500">{skill.category}</span>}
              {skill.description && <p className="text-sm text-slate-500 mt-2 line-clamp-2">{skill.description}</p>}
            </motion.div>
          ))}
          {skills.length === 0 && <p className="text-slate-500 col-span-5">No skills found.</p>}
        </div>
      )}

      {!loading && tab === 'users' && (
        <div className="grid grid-cols-5 gap-4">
          {users.map((u, i) => (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ y: -4 }}
            >
              <Link
                href={`/users/${u.id}`}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-emerald-500 transition block text-center"
              >
                {u.avatarUrl ? (
                  <img src={u.avatarUrl} alt={u.name} className="w-14 h-14 rounded-full object-cover mx-auto mb-2" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center mx-auto mb-2">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <h3 className="font-semibold">{u.name}</h3>
                {u.location && <p className="text-xs text-slate-500">{u.location}</p>}
              </Link>
            </motion.div>
          ))}
          {users.length === 0 && <p className="text-slate-500 col-span-5">No users found.</p>}
        </div>
      )}

      {meta && <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />}
    </PageTransition>
  );
}