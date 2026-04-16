import { useState, useEffect } from 'react';
import api from '../lib/api';
import ItemCard from '../components/ItemCard';

const CATEGORIES = ['Shirt', 'Pants', 'Dress', 'Jacket', 'Sweater', 'Skirt', 'Shorts', 'Shoes', 'Accessories', 'Other'];

export default function Browse() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [size, setSize] = useState('');

  const fetchItems = (p = 1, reset = false) => {
    if (reset) setPage(1);
    setLoading(true);
    const params = new URLSearchParams({
      page: reset ? 1 : p,
      limit: 12,
      ...(search && { search }),
      ...(category && { category }),
      ...(size && { size })
    });
    api.get(`/items?${params}`)
      .then(({ data }) => {
        setItems(data.items);
        setTotal(data.total);
        setPages(data.pages);
        if (!reset) setPage(data.page);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems(1, true);
  }, [search, category, size]);

  const handlePageChange = (p) => {
    fetchItems(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white mb-6">
        Browse Items
      </h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8 p-4 rounded-2xl bg-white dark:bg-stone-900/50 border border-stone-200 dark:border-stone-800 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input
            type="search"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-12"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input w-full sm:w-44 cursor-pointer">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Size (e.g. M, 32)"
          value={size}
          onChange={(e) => setSize(e.target.value)}
          className="input w-full sm:w-32"
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="aspect-square bg-stone-200 dark:bg-stone-700 animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded-lg animate-pulse" />
                <div className="h-3 w-2/3 bg-stone-200 dark:bg-stone-700 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <>
          <p className="text-stone-500 dark:text-stone-400 text-sm mb-6">
            {total} item{total !== 1 ? 's' : ''} found
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item, i) => (
              <ItemCard key={item._id} item={item} index={i} />
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex flex-wrap justify-center gap-3 mt-12">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                Previous
              </button>
              <span className="flex items-center px-4 text-stone-600 dark:text-stone-400 text-sm">
                Page {page} of {pages}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= pages}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
              >
                Next
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="card py-20 px-6 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
            <svg className="w-10 h-10 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <p className="text-lg font-medium text-stone-700 dark:text-stone-300 mb-2">No items found</p>
          <p className="text-stone-500 dark:text-stone-400 mb-6">Try adjusting your search or filters</p>
          <button
            onClick={() => { setSearch(''); setCategory(''); setSize(''); }}
            className="btn-secondary"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
