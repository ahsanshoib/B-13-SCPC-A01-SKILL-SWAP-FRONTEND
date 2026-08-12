'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { User, UserSkill, LearningGoal } from '@/types';
import PageTransition from '@/components/PageTransition';

export default function PublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user: me } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<(User & { teachingSkills: UserSkill[]; learningGoals: LearningGoal[] }) | null>(null);
  const [mySkills, setMySkills] = useState<UserSkill[]>([]);
  const [form, setForm] = useState({ offeredSkillId: '', requestedSkillId: '', message: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    load();
  }, [id, me]);

  const load = async () => {
    try {
      const res = await apiRequest<{ data: any }>(`/users/${id}, { auth: false }`);
      setProfile(res.data);
      if (me) {
        const mine = await apiRequest<{ data: UserSkill[] }>(`/user-skills?userId=${me.id}`);
        setMySkills(mine.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const sendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!me) {
      router.push('/login');
      return;
    }
    try {
      await apiRequest('/swap-requests', { method: 'POST', body: { receiverId: id, ...form } });
      setMsg('Swap request sent successfully!');
      setForm({ offeredSkillId: '', requestedSkillId: '', message: '' });
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  if (!profile) return <p className="text-slate-500">Loading...</p>;

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 mb-6">
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt={profile.name} className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-emerald-500" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 font-bold text-2xl mx-auto mb-3">
              {profile.name.charAt(0).toUpperCase()}
            </div>
          )}
          <h1 className="text-2xl font-bold">{profile.name}</h1>
          {profile.location && <p className="text-slate-500 text-sm">{profile.location}</p>}
          {profile.bio && <p className="text-slate-500 mt-3">{profile.bio}</p>}
        </div>

        <div className="mb-6">
          <h2 className="font-semibold mb-2">Can teach</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {profile.teachingSkills?.map((ts) => (
              <span key={ts.id} className="bg-emerald-500/10 text-emerald-500 text-sm px-3 py-1 rounded-full">
                {ts.skill.name} · {ts.level}
              </span>
            ))}
            {(!profile.teachingSkills || profile.teachingSkills.length === 0) && (
              <p className="text-slate-500 text-sm">No teaching skills added yet.</p>
            )}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="font-semibold mb-2">Wants to learn</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {profile.learningGoals?.map((lg) => (
              <span key={lg.id} className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm px-3 py-1 rounded-full">
                {lg.skill.name}
              </span>
            ))}
            {(!profile.learningGoals || profile.learningGoals.length === 0) && (
              <p className="text-slate-500 text-sm">No learning goals added yet.</p>
            )}
          </div>
        </div>

        {me && me.id !== profile.id && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-semibold mb-4">Send a Swap Request</h2>
            <form onSubmit={sendRequest} className="space-y-3">
              <select
                required
                value={form.offeredSkillId}
                onChange={(e) => setForm({ ...form, offeredSkillId: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
              >
                <option value="">Skill you will teach</option>
                {mySkills.map((ms) => (
                  <option key={ms.id} value={ms.skillId}>{ms.skill.name}</option>
                ))}
              </select>
              <select
                required
                value={form.requestedSkillId}
                onChange={(e) => setForm({ ...form, requestedSkillId: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
              >
                <option value="">Skill you want to learn from them</option>
                {profile.teachingSkills?.map((ts) => (
                  <option key={ts.id} value={ts.skillId}>{ts.skill.name}</option>
                ))}
              </select>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Message (optional)"
                rows={3}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
              />
              {msg && <p className="text-emerald-500 text-sm">{msg}</p>}
              <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition">
                Send Request
              </button>
            </form>
          </div>
        )}
      </div>
    </PageTransition>
  );
}