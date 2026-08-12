'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { SwapRequest, SwapSession } from '@/types';

export default function SwapsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<'requests' | 'sessions'>('requests');
  const [requests, setRequests] = useState<SwapRequest[]>([]);
  const [sessions, setSessions] = useState<SwapSession[]>([]);
  const [msg, setMsg] = useState('');

  const [sessionForm, setSessionForm] = useState<{ [key: string]: string }>({});
  const [reviewForm, setReviewForm] = useState<{ [key: string]: { rating: number; comment: string } }>({});

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (user) loadAll();
  }, [loading, user]);

  const loadAll = async () => {
    const [reqRes, sesRes] = await Promise.all([
      apiRequest<{ data: SwapRequest[] }>('/swap-requests'),
      apiRequest<{ data: SwapSession[] }>('/swap-sessions'),
    ]);
    setRequests(reqRes.data);
    setSessions(sesRes.data);
  };

  const showMsg = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3000);
  };

  const updateRequestStatus = async (id: string, status: string) => {
    try {
      await apiRequest(`/swap-requests/${id}, { method: 'PATCH', body: { status } }`);
      loadAll();
      showMsg(`Request ${status.toLowerCase()}`);
    } catch (err: any) {
      showMsg(err.message);
    }
  };

  const scheduleSession = async (req: SwapRequest) => {
    const scheduledAt = sessionForm[req.id];
    if (!scheduledAt) {
      showMsg('Please pick a date/time first');
      return;
    }
    try {
      await apiRequest('/swap-sessions', {
        method: 'POST',
        body: {
          swapRequestId: req.id,
          skillId: req.requestedSkillId,
          scheduledAt: new Date(scheduledAt).toISOString(),
        },
      });
      loadAll();
      showMsg('Session scheduled');
    } catch (err: any) {
      showMsg(err.message);
    }
  };

  const completeSession = async (id: string) => {
    try {
      await apiRequest(`/swap-sessions/${id}, { method: 'PATCH', body: { status: 'COMPLETED' } }`);
      loadAll();
      showMsg('Session marked completed');
    } catch (err: any) {
      showMsg(err.message);
    }
  };

  const submitReview = async (sessionId: string) => {
    const review = reviewForm[sessionId];
    if (!review?.rating) {
      showMsg('Please give a rating');
      return;
    }
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: { sessionId, rating: review.rating, comment: review.comment },
      });
      showMsg('Review submitted, thank you!');
    } catch (err: any) {
      showMsg(err.message);
    }
  };

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Swaps</h1>

      {msg && (
        <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-2 rounded-md">
          {msg}
        </div>
      )}

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setTab('requests')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
            tab === 'requests' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300'
          }`}
        >
          Requests
        </button>
        <button
          onClick={() => setTab('sessions')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
            tab === 'sessions' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300'
          }`}
        >
          Sessions
        </button>
      </div>

      {tab === 'requests' && (
        <div className="grid gap-4">
          {requests.map((r) => {
            const isReceiver = r.receiverId === user.id;
            return (
              <div key={r.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm">
                      <span className="text-emerald-400">{r.offeredSkill.name}</span>
                      {' ↔️ '}
                      <span className="text-emerald-400">{r.requestedSkill.name}</span>
                    </p>
                    {r.message && <p className="text-slate-400 text-sm mt-1">&quot;{r.message}&quot;</p>}
                    <span className="text-xs text-slate-500">{r.status}</span>
                  </div>

                  <div className="flex gap-2">
                    {r.status === 'PENDING' && isReceiver && (
                      <>
                        <button
                          onClick={() => updateRequestStatus(r.id, 'ACCEPTED')}
                          className="text-xs bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-md font-medium"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => updateRequestStatus(r.id, 'REJECTED')}
                          className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-md"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {r.status === 'PENDING' && !isReceiver && (
                      <button
                        onClick={() => updateRequestStatus(r.id, 'CANCELLED')}
                        className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-md"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {r.status === 'ACCEPTED' && (
                  <div className="flex gap-2 mt-3 items-center">
                    <input
                      type="datetime-local"
                      onChange={(e) => setSessionForm({ ...sessionForm, [r.id]: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-md px-2 py-1 text-sm"
                    />
                    <button
                      onClick={() => scheduleSession(r)}
                      className="text-xs bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-md font-medium"
                    >
                      Schedule Session
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {requests.length === 0 && <p className="text-slate-500 text-sm">No swap requests yet.</p>}
        </div>
      )}

      {tab === 'sessions' && (
        <div className="grid gap-4">
          {sessions.map((s) => (
            <div key={s.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">{s.skill.name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(s.scheduledAt).toLocaleString()} · {s.status}
                  </p>
                </div>
                {s.status === 'SCHEDULED' && (
                  <button
                    onClick={() => completeSession(s.id)}
                    className="text-xs bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-md font-medium"
                  >
                    Mark Completed
                  </button>
                )}
              </div>

              {s.status === 'COMPLETED' && (
                <div className="mt-3 border-t border-slate-800 pt-3">
                  <p className="text-sm text-slate-400 mb-2">Leave a review for this session</p>
                  <div className="flex gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() =>
                          setReviewForm({
                            ...reviewForm,
                            [s.id]: { ...reviewForm[s.id], rating: n, comment: reviewForm[s.id]?.comment || '' },
                          })
                        }
                        className={`text-lg ${
                          (reviewForm[s.id]?.rating || 0) >= n ? 'text-yellow-400' : 'text-slate-700'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Comment (optional)"
                    value={reviewForm[s.id]?.comment || ''}
                    onChange={(e) =>
                      setReviewForm({
                        ...reviewForm,
                        [s.id]: { rating: reviewForm[s.id]?.rating || 0, comment: e.target.value },
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-sm mb-2"
                    rows={2}
                  />
                  <button
                    onClick={() => submitReview(s.id)}
                    className="text-xs bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-md font-medium"
                  >
                    Submit Review
                  </button>
                </div>
              )}
            </div>
          ))}
          {sessions.length === 0 && <p className="text-slate-500 text-sm">No sessions yet.</p>}
        </div>
      )}
    </div>
  );
}