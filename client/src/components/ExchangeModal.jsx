import { useState, useEffect } from 'react';
import api, { getImageUrl } from '../lib/api';

const STATUS_STYLES = {
  pending: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
  accepted: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  in_progress: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  completed: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  rejected: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
  cancelled: 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;
  const label = status?.replace('_', ' ') || 'pending';
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${style}`}>
      {label}
    </span>
  );
}

export default function ExchangeModal({ isOpen, onClose, item, user, onSuccess }) {
  const [mode, setMode] = useState('swap'); // 'swap' | 'points'
  const [myItems, setMyItems] = useState([]);
  const [pointsConfig, setPointsConfig] = useState({ pointsPerItem: 10 });
  const [userPoints, setUserPoints] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      setSelectedItem(null);
      api.get('/exchanges/config').then(({ data }) => setPointsConfig(data)).catch(() => {});
      api.get('/users/profile').then(({ data }) => setUserPoints(data.points ?? 20)).catch(() => {});
      api.get('/items/my').then(({ data }) => setMyItems(data.items || [])).catch(() => setMyItems([]));
    }
  }, [isOpen]);

  const pointsPerItem = pointsConfig.pointsPerItem || 10;
  const hasEnoughPoints = userPoints >= pointsPerItem;
  const availableItems = myItems.filter(i => i.isAvailable !== false && i._id !== item?._id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'swap') {
        if (!selectedItem) {
          setError('Please select an item to offer');
          return;
        }
        await api.post('/exchanges', {
          itemId: item._id,
          type: 'swap',
          offeredItemId: selectedItem
        });
      } else {
        if (!hasEnoughPoints) {
          setError(`You need ${pointsPerItem} points. You have ${userPoints}.`);
          return;
        }
        await api.post('/exchanges', {
          itemId: item._id,
          type: 'points'
        });
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create exchange');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
              Get this item
            </h2>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => setMode('swap')}
              className={`flex-1 py-2.5 rounded-xl font-medium transition-colors ${
                mode === 'swap'
                  ? 'bg-brand-500 text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              🔄 Swap
            </button>
            <button
              type="button"
              onClick={() => setMode('points')}
              className={`flex-1 py-2.5 rounded-xl font-medium transition-colors ${
                mode === 'points'
                  ? 'bg-brand-500 text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              💰 {pointsPerItem} pts
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'swap' ? (
              <div>
                <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                  Select an item to offer
                </label>
                {availableItems.length === 0 ? (
                  <p className="text-sm text-amber-600 dark:text-amber-400 py-4">
                    You don't have any items to swap. Add items from your dashboard.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {availableItems.map((i) => (
                      <button
                        key={i._id}
                        type="button"
                        onClick={() => setSelectedItem(selectedItem === i._id ? null : i._id)}
                        className={`p-3 rounded-xl border-2 text-left transition-all ${
                          selectedItem === i._id
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                            : 'border-stone-200 dark:border-stone-700 hover:border-stone-300'
                        }`}
                      >
                        <div className="aspect-square bg-stone-100 dark:bg-stone-800 rounded-lg mb-2 overflow-hidden">
                          {i.image ? (
                            <img src={getImageUrl(i.image)} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-stone-400">
                              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4z" /></svg>
                            </div>
                          )}
                        </div>
                        <p className="text-sm font-medium line-clamp-1">{i.title}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50">
                <p className="text-sm text-stone-600 dark:text-stone-400">
                  Your balance: <span className="font-semibold text-stone-900 dark:text-white">{userPoints} pts</span>
                </p>
                <p className="text-sm text-stone-500 dark:text-stone-500 mt-1">
                  Cost: {pointsPerItem} pts
                </p>
                {!hasEnoughPoints && (
                  <p className="text-sm text-amber-600 dark:text-amber-400 mt-2">
                    You don't have enough points. List items to earn 5 pts each!
                  </p>
                )}
              </div>
            )}

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || (mode === 'swap' && (!selectedItem || availableItems.length === 0)) || (mode === 'points' && !hasEnoughPoints)}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
