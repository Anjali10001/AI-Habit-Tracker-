import { useEffect, useState } from 'react';
import { Flame, Plus, Trash2, CheckCircle2, Circle, Sparkles, LogOut } from 'lucide-react';
import api from './api';
import Heatmap90 from './components/Heatmap90';

const CATEGORIES = ['Coding', 'Health', 'Study', 'Fitness', 'Mindfulness', 'Other'];

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  const [habits, setHabits] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Coding');
  const [insight, setInsight] = useState(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (user) {
      fetchHabits();
      fetchInsight();
    }
  }, [user]);

  async function fetchHabits() {
    try {
      const { data } = await api.get('/habits');
      setHabits(data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  }

  async function fetchInsight() {
    setLoadingInsight(true);
    try {
      const { data } = await api.get('/ai/insights');
      setInsight(data);
    } catch (err) {
      console.error('Could not load insight', err);
    } finally {
      setLoadingInsight(false);
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError('');
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? authForm
        : { email: authForm.email, password: authForm.password };
      const { data } = await api.post(endpoint, payload);

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({ id: data.id, name: data.name, email: data.email }));
      setUser({ id: data.id, name: data.name, email: data.email });
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Authentication failed.');
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setHabits([]);
    setInsight(null);
  }

  async function handleAddHabit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const { data } = await api.post('/habits', { title, category });
      setHabits((prev) => [data, ...prev]);
      setTitle('');
      fetchInsight();
    } catch (err) {
      console.error('Add habit error', err);
    }
  }

  async function handleToggle(id) {
    try {
      const { data } = await api.patch(`/habits/${id}/toggle`, { date: todayStr });
      setHabits((prev) => prev.map((h) => (h._id === id ? data : h)));
    } catch (err) {
      console.error('Toggle error', err);
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/habits/${id}`);
      setHabits((prev) => prev.filter((h) => h._id !== id));
    } catch (err) {
      console.error('Delete error', err);
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h1 className="text-2xl font-bold mb-1">AI Habit Tracker</h1>
          <p className="text-sm text-slate-400 mb-6">
            {isRegister ? 'Create your account to start tracking.' : 'Sign in to continue your streaks.'}
          </p>

          {authError && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {isRegister && (
              <input
                type="text"
                placeholder="Full name"
                required
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
              />
            )}
            <input
              type="email"
              placeholder="Email address"
              required
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
            />
            <input
              type="password"
              placeholder="Password (min 6 chars)"
              required
              minLength={6}
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-medium text-sm transition-colors"
            >
              {isRegister ? 'Create Account' : 'Log In'}
            </button>
          </form>

          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setAuthError('');
            }}
            className="mt-4 w-full text-center text-sm text-slate-400 hover:text-slate-200"
          >
            {isRegister ? 'Already have an account? Log in' : "Don't have an account? Register"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Hey, {user.name}</h1>
            <p className="text-sm text-slate-400">Keep your daily streak going.</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-sm text-slate-300"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </header>

        <form onSubmit={handleAddHabit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Add a new habit (e.g., Solve 2 DSA problems)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm focus:outline-none focus:border-emerald-500"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm focus:outline-none focus:border-emerald-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </form>

        <Heatmap90 habits={habits} />

        <div className="space-y-3">
          {habits.length === 0 ? (
            <p className="text-center text-slate-500 py-8 text-sm">
              No habits yet. Add your first habit above to get started.
            </p>
          ) : (
            habits.map((habit) => {
              const doneToday = habit.completedDates.includes(todayStr);
              return (
                <div
                  key={habit._id}
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-900 border border-slate-800"
                >
                  <button
                    onClick={() => handleToggle(habit._id)}
                    className="flex items-center gap-3 text-left flex-1"
                  >
                    {doneToday ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-600 hover:text-slate-400 shrink-0" />
                    )}
                    <div>
                      <p className={`font-medium ${doneToday ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                        {habit.title}
                      </p>
                      <span className="text-xs text-slate-500">{habit.category}</span>
                    </div>
                  </button>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-amber-400 text-sm font-medium" title="Current streak">
                      <Flame className="w-4 h-4" />
                      {habit.currentStreak}d
                    </div>
                    <button
                      onClick={() => handleDelete(habit._id)}
                      className="text-slate-500 hover:text-red-400 transition-colors"
                      title="Delete habit"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              AI Coach Insights
              {insight?.source && (
                <span className="text-xs font-normal text-slate-500">({insight.source})</span>
              )}
            </div>
            <button
              onClick={fetchInsight}
              disabled={loadingInsight}
              className="text-xs text-slate-400 hover:text-slate-200 disabled:opacity-50"
            >
              {loadingInsight ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
          {insight ? (
            <div className="space-y-3 text-sm text-slate-300">
              <p>{insight.summary}</p>
              <ul className="list-disc list-inside space-y-1 text-slate-400">
                {insight.recoveryPlan?.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Loading your insights...</p>
          )}
        </div>
      </div>
    </div>
  );
}