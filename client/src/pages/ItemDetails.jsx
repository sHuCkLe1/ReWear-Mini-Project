import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getImageUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import ExchangeModal from '../components/ExchangeModal';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exchangeModalOpen, setExchangeModalOpen] = useState(false);

  useEffect(() => {
    api.get(`/items/${id}`)
      .then(({ data }) => setItem(data))
      .catch(() => {
        toast.error('Item not found');
        navigate('/browse');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const isOwner = user && item && item.owner?._id === user._id;
  const isAvailable = item?.isAvailable !== false;

  if (loading || !item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="card animate-pulse flex flex-col md:flex-row">
          <div className="md:w-1/2 aspect-square bg-stone-200 dark:bg-stone-700" />
          <div className="md:w-1/2 p-8 space-y-4">
            <div className="h-8 w-3/4 bg-stone-200 dark:bg-stone-700 rounded" />
            <div className="h-4 w-1/2 bg-stone-200 dark:bg-stone-700 rounded" />
            <div className="h-24 bg-stone-200 dark:bg-stone-700 rounded" />
          </div>
        </div>
      </div>
    );
  }

  const imageUrl = getImageUrl(item.image);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="card overflow-hidden flex flex-col md:flex-row shadow-lg">
        <div className="md:w-1/2 aspect-square bg-stone-100 dark:bg-stone-800 overflow-hidden group">
          {imageUrl ? (
            <img src={imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-400">
              <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 20 20"><path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" /></svg>
            </div>
          )}
        </div>
        <div className="md:w-1/2 p-6 md:p-8 flex flex-col">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300">
              {item.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400">
              Size {item.size}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-earth-100 dark:bg-earth-900/20 text-earth-700 dark:text-earth-300">
              {item.condition}
            </span>
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-stone-900 dark:text-white mb-4">
            {item.title}
          </h1>
          <p className="text-stone-700 dark:text-stone-300 mb-6 flex-1">
            {item.description}
          </p>
          {item.owner && (
            <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">
              Listed by <span className="font-medium text-stone-700 dark:text-stone-300">{item.owner.name}</span>
            </p>
          )}
          {isOwner ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to={`/item/${id}/edit`} className="btn-primary flex-1 text-center">
                Edit Item
              </Link>
              <Link to="/dashboard" className="btn-secondary flex-1 text-center">
                View in Dashboard
              </Link>
            </div>
          ) : user ? (
            <>
              {!isAvailable && (
                <p className="text-amber-600 dark:text-amber-400 text-sm mb-3">This item is no longer available for exchange.</p>
              )}
              <button
                onClick={() => setExchangeModalOpen(true)}
                disabled={!isAvailable}
                className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                Get this item
              </button>
              <ExchangeModal
                isOpen={exchangeModalOpen}
                onClose={() => setExchangeModalOpen(false)}
                item={item}
                user={user}
                onSuccess={() => toast.success('Exchange request sent!')}
              />
            </>
          ) : (
            <Link to="/login" className="btn-primary w-full py-3 text-center block">
              Log in to Get this item
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
