'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { UserSkill } from '@/types';
import PageTransition from '@/components/PageTransition';

export default function SkillDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user: me } = useAuth();
  const router = useRouter();

  const [listing, setListing] = useState<UserSkill | null>(null);
  const [mySkills, setMySkills] = useState<UserSkill[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [offeredSkillId, setOfferedSkillId] = useState('');
  const [message, setMessage] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => { load(); }, [id, me]);

  const load = async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const res = await apiRequest<{ data: UserSkill }>(`/user-skills/${id}, { auth: false }`);
      setListing(res.data);
      if (me) {
        const mine = await apiRequest<{ data: UserSkill[] }>(`/user-skills?userId=${me.id}`);
        setMySkills(mine.data);
      }
    } catch (e: any) {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const requestAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!me) {
      router.push('/login');
      return;
    }
    if (!offeredSkillId) {
      setMsg('Please select a skill to offer in return');
      return;
    }
    try {
      await apiRequest('/swap-requests', {
        method: 'POST',
        body: {
          receiverId: listing!.userId,
          offeredSkillId,
          requestedSkillId: listing!.skillId,
          message,
        },
      });
      setMsg('Request sent to the author successfully!');
      setShowForm(false);
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  if (loading) return <p className="text-slate-500">Loading...</p>;

  if (notFound || !listing) {
    return (
      <PageTransition>
        <div className="max-w-md mx-auto mt-16">
          <h1 className="text-2xl font-bold mb-3">Skill listing not found</h1>
          <p className="text-slate-500 mb-6">This listing doesn&apos;t exist anymore or the link is outdated.</p>
          <button onClick={() => router.push('/')} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition">
            Back to Explore
          </button>
        </div>
      </PageTransition>
    );
  }

  const isOwner = me?.id === listing.userId;

  return (
    <PageTransition>
      <div className="max-w-xl mx-auto">
        <div className="h-56 w-full rounded-xl overflow-hidden relative bg-gradient-to-br from-emerald-400 to-indigo-500 mb-6">
          {listing.imageUrl && <img src={listing.imageUrl} alt={listing.skill.name} className="absolute inset-0 w-full h-full object-cover" />}
        </div>

        <h1 className="text-3xl font-bold mb-1">{listing.skill.name}</h1>
        <span className="text-sm text-emerald-500 font-medium">{listing.level}</span>

        {listing.description && <p className="text-slate-500 mt-4">{listing.description}</p>}

        {listing.user && (
          <Link href={`/users/${listing.user.id}`} className="flex items-center justify-center gap-3 mt-6 mb-8 hover:opacity-80 transition">
            {listing.user.avatarUrl ? (
              <img src={listing.user.avatarUrl} alt={listing.user.name} className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
                {listing.user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-sm font-medium">Taught by {listing.user.name}</span>
          </Link>
        )}

        {msg && (
          <div className="mb-4 inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-sm px-4 py-2 rounded-md">
            {msg}
          </div>
        )}

        {!isOwner && !showForm && (
          <button
            onClick={() => (me ? setShowForm(true) : router.push('/login'))}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-6 py-2.5 rounded-md transition"
          >
            Request Author
          </button>
        )}

        {!isOwner && showForm && (
          <form onSubmit={requestAuthor} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-left space-y-3">
            <p className="text-sm text-slate-500 text-center mb-2">Which skill of yours will you offer in return?</p>
            <select
              required
              value={offeredSkillId}
              onChange={(e) => setOfferedSkillId(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
            >
              <option value="">Select a skill you teach</option>
              {mySkills.map((ms) => (
                <option key={ms.id} value={ms.skillId}>{ms.skill.name}</option>
              ))}
            </select>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message (optional)"
              rows={3}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
            />
            {mySkills.length === 0 && (
              <p className="text-xs text-amber-500">You haven&apos;t added any teaching skills yet. Add one from your Dashboard first.</p>
            )}
            <div className="flex gap-2">
              <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition">
                Send Request
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-md transition">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </PageTransition>
  );
}