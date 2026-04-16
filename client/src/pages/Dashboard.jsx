import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getImageUrl } from '../lib/api';
import ItemCard from '../components/ItemCard';
import { StatusBadge } from '../components/ExchangeModal';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('items');
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState(null);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get('/items/my').then((r) => r.data).catch(() => ({ items: [] })),
      api.get('/exchanges').then((r) => r.data).catch(() => []),
      api.get('/users/profile').then((r) => r.data).catch(() => null)
    ]).then(([itemsRes, exs, profile]) => {
      setMyItems(itemsRes.items || []);
      setExchanges(exs || []);
      setUserProfile(profile);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExchangeAction = async (id, action) => {
    setActioning(id);
    try {
      if (action === 'accept') {
        await api.put(`/exchanges/${id}`, { status: 'accepted' });
        toast.success('Exchange accepted!');
      } else if (action === 'reject') {
        await api.put(`/exchanges/${id}`, { status: 'rejected' });
        toast.success('Exchange rejected');
      } else if (action === 'start') {
        await api.put(`/exchanges/${id}/start`);
        toast.success('Exchange started');
      } else if (action === 'complete') {
        await api.put(`/exchanges/${id}/complete`);
        toast.success('Exchange completed!');
      } else if (action === 'cancel') {
        await api.put(`/exchanges/${id}/cancel`);
        toast.success('Exchange cancelled');
      }
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setActioning(null);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!confirm('Delete this item?')) return;
    try {
      await api.delete(`/items/${id}`);
      toast.success('Item deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const received = exchanges.filter((e) => String(e.owner?._id) === String(user?._id));
  const sent = exchanges.filter((e) => String(e.requester?._id) === String(user?._id));
  const pendingReceived = received.filter((e) => e.status === 'pending');

  const canAccept = (ex) => ex.status === 'pending';
  const canStart = (ex) => ex.status === 'accepted';
  const canComplete = (ex) => ['accepted', 'in_progress'].includes(ex.status);
  const canCancel = (ex) => ['pending', 'accepted', 'in_progress'].includes(ex.status);
  const isOwner = (ex) => String(ex.owner?._id) === String(user?._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white">
          Dashboard
        </h1>
        {userProfile && (
          <p className="text-stone-500 dark:text-stone-400">
            💰 <span className="font-semibold text-stone-700 dark:text-stone-300">{userProfile.points ?? 20}</span> points
          </p>
        )}
      </div>

      <div className="flex gap-1 mb-8 p-1 rounded-xl bg-stone-100 dark:bg-stone-800/50 w-fit flex-wrap">
        <button
          onClick={() => setActiveTab('items')}
          className={`px-5 py-2.5 font-medium rounded-lg transition-all duration-200 ${
            activeTab === 'items'
              ? 'bg-white dark:bg-stone-700 text-brand-600 dark:text-brand-400 shadow-sm'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300'
          }`}
        >
          My Items
        </button>
        <button
          onClick={() => setActiveTab('received')}
          className={`px-5 py-2.5 font-medium rounded-lg transition-all duration-200 ${
            activeTab === 'received'
              ? 'bg-white dark:bg-stone-700 text-brand-600 dark:text-brand-400 shadow-sm'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300'
          }`}
        >
          Incoming {pendingReceived.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 text-xs bg-brand-500 text-white rounded-full">
              {pendingReceived.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={`px-5 py-2.5 font-medium rounded-lg transition-all duration-200 ${
            activeTab === 'sent'
              ? 'bg-white dark:bg-stone-700 text-brand-600 dark:text-brand-400 shadow-sm'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300'
          }`}
        >
          My Requests
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="aspect-square bg-stone-200 dark:bg-stone-700" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded" />
                <div className="h-3 w-2/3 bg-stone-200 dark:bg-stone-700 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === 'items' ? (
        <>
          <div className="flex justify-between items-center mb-4">
            <p className="text-stone-500 dark:text-stone-400">{myItems.length} item(s)</p>
            <Link to="/add" className="btn-primary">Add Item</Link>
          </div>
          {myItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {myItems.map((item, i) => (
                <div key={item._id} className="relative group">
                  <ItemCard item={item} index={i} />
                  <div className="absolute top-2 left-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
                    <Link
                      to={`/item/${item._id}/edit`}
                      className="p-2.5 bg-white/95 dark:bg-stone-800/95 backdrop-blur-sm rounded-xl shadow-lg text-sm font-medium hover:bg-brand-500 hover:text-white transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDeleteItem(item._id)}
                      className="p-2.5 bg-white/95 dark:bg-stone-800/95 backdrop-blur-sm rounded-xl shadow-lg text-sm font-medium hover:bg-red-500 hover:text-white transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
                <svg className="w-10 h-10 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              </div>
              <p className="text-stone-600 dark:text-stone-300 font-medium mb-2">No items yet</p>
              <p className="text-stone-500 dark:text-stone-400 text-sm mb-6">List your first item to start exchanging</p>
              <Link to="/add" className="btn-primary inline-flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                Add your first item
              </Link>
            </div>
          )}
        </>
      ) : activeTab === 'received' ? (
        <div className="space-y-4">
          {received.length > 0 ? received.map((ex) => (
            <ExchangeCard
              key={ex._id}
              exchange={ex}
              variant="received"
              onAction={handleExchangeAction}
              actioning={actioning}
              canAccept={canAccept(ex)}
              canStart={canStart(ex)}
              canComplete={canComplete(ex)}
              canCancel={canCancel(ex)}
              isOwner={isOwner(ex)}
            />
          )) : (
            <p className="text-stone-500 dark:text-stone-400">No incoming exchange requests yet.</p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {sent.length > 0 ? sent.map((ex) => (
            <ExchangeCard
              key={ex._id}
              exchange={ex}
              variant="sent"
              onAction={handleExchangeAction}
              actioning={actioning}
              canAccept={canAccept(ex)}
              canStart={canStart(ex)}
              canComplete={canComplete(ex)}
              canCancel={canCancel(ex)}
              isOwner={isOwner(ex)}
            />
          )) : (
            <p className="text-stone-500 dark:text-stone-400">You haven't sent any exchange requests yet.</p>
          )}
        </div>
      )}
    </div>
  );
}

function ExchangeCard({ exchange, variant, onAction, actioning, canAccept, canStart, canComplete, canCancel, isOwner }) {
  const item = exchange.itemRequested;
  const otherUser = variant === 'received' ? exchange.requester : exchange.owner;

  return (
    <div className="card p-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <Link to={`/item/${item?._id}`} className="flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800">
          {item?.image ? (
            <img src={getImageUrl(item.image)} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-400">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4z" /></svg>
            </div>
          )}
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Link to={`/item/${item?._id}`} className="font-medium text-brand-600 dark:text-brand-400 hover:underline">
              {item?.title}
            </Link>
            <StatusBadge status={exchange.status} />
          </div>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            {variant === 'received' ? (
              <>Request from <span className="font-medium">{otherUser?.name}</span> via {exchange.type === 'swap' ? 'swap' : `${exchange.pointsUsed} pts`}</>
            ) : (
              <>You requested from <span className="font-medium">{otherUser?.name}</span></>
            )}
          </p>
          {exchange.type === 'swap' && exchange.offeredItem && (
            <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">
              Offered: {exchange.offeredItem?.title || 'Item'}
            </p>
          )}
        </div>
        {!['completed', 'rejected', 'cancelled'].includes(exchange.status) && (
          <div className="flex flex-wrap gap-2">
            {isOwner && canAccept && (
              <>
                <button
                  onClick={() => onAction(exchange._id, 'accept')}
                  disabled={actioning === exchange._id}
                  className="btn-primary text-sm py-2 disabled:opacity-50"
                >
                  Accept
                </button>
                <button
                  onClick={() => onAction(exchange._id, 'reject')}
                  disabled={actioning === exchange._id}
                  className="btn-secondary text-sm py-2 disabled:opacity-50"
                >
                  Reject
                </button>
              </>
            )}
            {canStart && (
              <button
                onClick={() => onAction(exchange._id, 'start')}
                disabled={actioning === exchange._id}
                className="btn-secondary text-sm py-2 disabled:opacity-50"
              >
                Start
              </button>
            )}
            {canComplete && (
              <button
                onClick={() => onAction(exchange._id, 'complete')}
                disabled={actioning === exchange._id}
                className="btn-primary text-sm py-2 disabled:opacity-50"
              >
                Complete
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => onAction(exchange._id, 'cancel')}
                disabled={actioning === exchange._id}
                className="text-sm py-2 text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
