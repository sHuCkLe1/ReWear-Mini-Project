import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    api.get('/users/profile').then(({ data }) => setProfile(data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white mb-6">
        Profile
      </h1>
      <div className="card p-8 shadow-lg">
        <div className="flex items-center gap-5 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-brand-500/30">
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-white">
              {user?.name}
            </h2>
            <p className="text-stone-500 dark:text-stone-400">{user?.email}</p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center py-3 px-4 rounded-xl bg-stone-50 dark:bg-stone-800/50">
            <span className="text-stone-500 dark:text-stone-400">Name</span>
            <span className="font-medium text-stone-900 dark:text-white">{user?.name}</span>
          </div>
          <div className="flex justify-between items-center py-3 px-4 rounded-xl bg-stone-50 dark:bg-stone-800/50">
            <span className="text-stone-500 dark:text-stone-400">Email</span>
            <span className="font-medium text-stone-900 dark:text-white">{user?.email}</span>
          </div>
          <div className="flex justify-between items-center py-3 px-4 rounded-xl bg-brand-50 dark:bg-brand-900/20">
            <span className="text-stone-500 dark:text-stone-400">Points</span>
            <span className="font-semibold text-brand-600 dark:text-brand-400">{profile?.points ?? 20}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
