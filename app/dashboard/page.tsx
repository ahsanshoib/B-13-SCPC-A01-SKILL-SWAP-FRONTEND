'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { fileToBase64 } from '@/lib/fileToBase64';
import { Skill, UserSkill, LearningGoal } from '@/types';
import PageTransition from '@/components/PageTransition';

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

export default function DashboardPage() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<'overview' | 'profile' | 'teaching' | 'learning'>('overview');
  const [profileForm, setProfileForm] = useState({ name: '', bio: '', location: '', avatarUrl: '' });

  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [teachingSkills, setTeachingSkills] = useState<UserSkill[]>([]);
  const [learningGoals, setLearningGoals] = useState<LearningGoal[]>([]);

  const [newTeach, setNewTeach] = useState({ skillId: '', level: 'BEGINNER', description: '', imageUrl: '' });
  const [newLearn, setNewLearn] = useState({ skillId: '', desiredLevel: 'BEGINNER', description: '' });

  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name, bio: user.bio || '', location: user.location || '', avatarUrl: user.avatarUrl || '' });
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [skillsRes, teachRes, learnRes] = await Promise.all([
        apiRequest<{ data: Skill[] }>('/skills?limit=100', { auth: false }),
        apiRequest<{ data: UserSkill[] }>(`/user-skills?userId=${user!.id}`),
        apiRequest<{ data: LearningGoal[] }>(`/learning-goals?userId=${user!.id}`),
      ]);
      setAllSkills(skillsRes.data);
      setTeachingSkills(teachRes.data);
      setLearningGoals(learnRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  const showMsg = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3000);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setProfileForm({ ...profileForm, avatarUrl: base64 });
  };

  const handleSkillImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setNewTeach({ ...newTeach, imageUrl: base64 });
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/users/${user!.id}, { method: 'PATCH', body: profileForm }`);
      await refreshUser();
      showMsg('Profile updated successfully');
    } catch (err: any) {
      showMsg(err.message);
    }
  };

  const addTeachingSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeach.skillId) return;
    try {
      await apiRequest('/user-skills', { method: 'POST', body: newTeach });
      setNewTeach({ skillId: '', level: 'BEGINNER', description: '', imageUrl: '' });
      loadData();
      showMsg('Teaching skill added');
    } catch (err: any) {
      showMsg(err.message);
    }
  };

  const removeTeachingSkill = async (id: string) => {
    await apiRequest(`/user-skills/${id}, { method: 'DELETE' }`);
    loadData();
  };

  const addLearningGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLearn.skillId) return;
    try {
      await apiRequest('/learning-goals', { method: 'POST', body: newLearn });
      setNewLearn({ skillId: '', desiredLevel: 'BEGINNER', description: '' });
      loadData();
      showMsg('Learning goal added');
    } catch (err: any) {
      showMsg(err.message);
    }
  };

  const removeLearningGoal = async (id: string) => {
    await apiRequest(`/learning-goals/${id}, { method: 'DELETE' }`);
    loadData();
  };

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;

  const teachChartData = LEVELS.map((level) => ({
    level,
    count: teachingSkills.filter((ts) => ts.level === level).length,
  }));

  const learnChartData = LEVELS.map((level) => ({
    level,
    count: learningGoals.filter((lg) => lg.desiredLevel === level).length,
  }));

  return (
    <PageTransition>
      <h1 className="text-2xl font-bold mb-6">My Dashboard</h1>

      {msg && (
        <div className="mb-4 inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-sm px-4 py-2 rounded-md">
          {msg}
        </div>
      )}

      <div className="flex items-center justify-center gap-3 mb-8 flex-wrap">
        {(['overview', 'profile', 'teaching', 'learning'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition ${
              tab === t ? 'bg-emerald-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t === 'teaching' ? 'Teaching Skills' : t === 'learning' ? 'Learning Goals' : t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-semibold mb-4">Teaching Skills by Level</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={teachChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#33415555" />
                <XAxis dataKey="level" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-semibold mb-4">Learning Goals by Level</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={learnChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#33415555" />
                <XAxis dataKey="level" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleProfileUpdate} className="max-w-md mx-auto space-y-4">
          <div className="flex flex-col items-center gap-3">
            {profileForm.avatarUrl ? (
              <img src={profileForm.avatarUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-emerald-500" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 font-bold text-2xl">
                {profileForm.name.charAt(0).toUpperCase()}
              </div>
            )}
            <input
  type="url"
  value={newTeach.imageUrl}
  onChange={(e) => setNewTeach({ ...newTeach, imageUrl: e.target.value })}
  placeholder="Image URL (e.g. https://...)"
  className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 w-56"
/>
          </div>

          <input
            value={profileForm.name}
            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            placeholder="Name"
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-center"
          />
          <input
            value={profileForm.location}
            onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
            placeholder="Location"
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-center"
          />
          <textarea
            value={profileForm.bio}
            onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
            placeholder="Bio"
            rows={4}
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 text-center"
          />
          <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition w-full">
            Save changes
          </button>
        </form>
      )}

      {tab === 'teaching' && (
        <div>
          <form onSubmit={addTeachingSkill} className="flex flex-wrap justify-center gap-3 mb-8 items-center">
            <select
              value={newTeach.skillId}
              onChange={(e) => setNewTeach({ ...newTeach, skillId: e.target.value })}
              className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
            >
              <option value="">Select a skill</option>
              {allSkills.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={newTeach.level}
              onChange={(e) => setNewTeach({ ...newTeach, level: e.target.value })}
              className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <label className="text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 cursor-pointer">
              {newTeach.imageUrl ? 'Image selected ✓' : 'Upload image'}
              <input type="file" accept="image/*" onChange={handleSkillImageUpload} className="hidden" />
            </label>
            <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition">
              Add
            </button>
          </form>

          <div className="grid grid-cols-3 gap-4">
            {teachingSkills.map((ts) => (
              <div key={ts.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 text-center">
                {ts.imageUrl && <img src={ts.imageUrl} alt={ts.skill.name} className="w-full h-28 object-cover rounded-md mb-3" />}
                <span className="font-medium">{ts.skill.name}</span>
                <span className="text-xs text-emerald-500 block mb-2">{ts.level}</span>
                <button onClick={() => removeTeachingSkill(ts.id)} className="text-red-500 text-sm hover:text-red-400">
                  Remove
                </button>
              </div>
            ))}
            {teachingSkills.length === 0 && (
              <p className="text-slate-500 text-sm col-span-3">You haven&apos;t added any teaching skills yet.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'learning' && (
        <div>
          <form onSubmit={addLearningGoal} className="flex flex-wrap justify-center gap-3 mb-8 items-center">
            <select
              value={newLearn.skillId}
              onChange={(e) => setNewLearn({ ...newLearn, skillId: e.target.value })}
              className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
            >
              <option value="">Select a skill</option>
              {allSkills.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={newLearn.desiredLevel}
              onChange={(e) => setNewLearn({ ...newLearn, desiredLevel: e.target.value })}
              className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition">
              Add
            </button>
          </form>

          <div className="grid grid-cols-3 gap-4">
            {learningGoals.map((lg) => (
              <div key={lg.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 text-center">
                <span className="font-medium">{lg.skill.name}</span>
                <span className="text-xs text-emerald-500 block mb-2">{lg.desiredLevel}</span>
                <button onClick={() => removeLearningGoal(lg.id)} className="text-red-500 text-sm hover:text-red-400">
                  Remove
                </button>
              </div>
            ))}
            {learningGoals.length === 0 && (
              <p className="text-slate-500 text-sm col-span-3">You haven&apos;t added any learning goals yet.</p>
            )}
          </div>
        </div>
      )}
    </PageTransition>
  );
}