'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { Skill, UserSkill, LearningGoal } from '@/types';

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

export default function DashboardPage() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<'profile' | 'teaching' | 'learning'>('profile');
  const [profileForm, setProfileForm] = useState({ name: '', bio: '', location: '' });

  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [teachingSkills, setTeachingSkills] = useState<UserSkill[]>([]);
  const [learningGoals, setLearningGoals] = useState<LearningGoal[]>([]);

  const [newTeach, setNewTeach] = useState({ skillId: '', level: 'BEGINNER', description: '' });
  const [newLearn, setNewLearn] = useState({ skillId: '', desiredLevel: 'BEGINNER', description: '' });

  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name, bio: user.bio || '', location: user.location || '' });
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
      setNewTeach({ skillId: '', level: 'BEGINNER', description: '' });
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

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Dashboard</h1>

      {msg && (
        <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-2 rounded-md">
          {msg}
        </div>
      )}

      <div className="flex gap-3 mb-6">
        {(['profile', 'teaching', 'learning'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition ${
              tab === t ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300'
            }`}
          >
            {t === 'teaching' ? 'Teaching Skills' : t === 'learning' ? 'Learning Goals' : 'Profile'}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleProfileUpdate} className="max-w-md space-y-4">
          <input
            value={profileForm.name}
            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            placeholder="Name"
            className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2"
          />
          <input
            value={profileForm.location}
            onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
            placeholder="Location"
            className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2"
          />
          <textarea
            value={profileForm.bio}
            onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
            placeholder="Bio"
            rows={4}
            className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2"
          />
          <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition">
            Save changes
          </button>
        </form>
      )}

      {tab === 'teaching' && (
        <div>
          <form onSubmit={addTeachingSkill} className="flex flex-wrap gap-3 mb-6 items-center">
            <select
              value={newTeach.skillId}
              onChange={(e) => setNewTeach({ ...newTeach, skillId: e.target.value })}
              className="bg-slate-900 border border-slate-800 rounded-md px-3 py-2"
            >
              <option value="">Select a skill</option>
              {allSkills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={newTeach.level}
              onChange={(e) => setNewTeach({ ...newTeach, level: e.target.value })}
              className="bg-slate-900 border border-slate-800 rounded-md px-3 py-2"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition">
              Add
            </button>
          </form>

          <div className="grid gap-3">
            {teachingSkills.map((ts) => (
              <div
                key={ts.id}
                className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 flex justify-between items-center"
              >
                <div>
                  <span className="font-medium">{ts.skill.name}</span>
                  <span className="text-xs text-emerald-400 ml-2">{ts.level}</span>
                </div>
                <button
                  onClick={() => removeTeachingSkill(ts.id)}
                  className="text-red-400 text-sm hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            ))}
            {teachingSkills.length === 0 && (
              <p className="text-slate-500 text-sm">You haven&apos;t added any teaching skills yet.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'learning' && (
        <div>
          <form onSubmit={addLearningGoal} className="flex flex-wrap gap-3 mb-6 items-center">
            <select
              value={newLearn.skillId}
              onChange={(e) => setNewLearn({ ...newLearn, skillId: e.target.value })}
              className="bg-slate-900 border border-slate-800 rounded-md px-3 py-2"
            >
              <option value="">Select a skill</option>
              {allSkills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={newLearn.desiredLevel}
              onChange={(e) => setNewLearn({ ...newLearn, desiredLevel: e.target.value })}
              className="bg-slate-900 border border-slate-800 rounded-md px-3 py-2"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-medium px-4 py-2 rounded-md transition">
              Add
            </button>
          </form>

          <div className="grid gap-3">
            {learningGoals.map((lg) => (
              <div
                key={lg.id}
                className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 flex justify-between items-center"
              >
                <div>
                  <span className="font-medium">{lg.skill.name}</span>
                  <span className="text-xs text-emerald-400 ml-2">{lg.desiredLevel}</span>
                </div>
                <button
                  onClick={() => removeLearningGoal(lg.id)}
                  className="text-red-400 text-sm hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            ))}
            {learningGoals.length === 0 && (
              <p className="text-slate-500 text-sm">You haven&apos;t added any learning goals yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}