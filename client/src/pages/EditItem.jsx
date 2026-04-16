import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';

const CATEGORIES = ['Shirt', 'Pants', 'Dress', 'Jacket', 'Sweater', 'Skirt', 'Shorts', 'Shoes', 'Accessories', 'Other'];
const CONDITIONS = ['Like New', 'Good', 'Fair', 'Worn'];

export default function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('idle');
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    size: '',
    condition: '',
    image: null
  });

  useEffect(() => {
    api.get(`/items/${id}`)
      .then(({ data }) => setForm({
        title: data.title,
        description: data.description,
        category: data.category,
        size: data.size,
        condition: data.condition
      }))
      .catch(() => {
        toast.error('Item not found');
        navigate('/browse');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) setForm((f) => ({ ...f, image: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(form.image ? 'analyzing' : 'saving');
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('size', form.size);
      fd.append('condition', form.condition);
      if (form.image) fd.append('image', form.image);
      setStatus('saving');
      await api.put(`/items/${id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Item updated!');
      navigate(`/item/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update item');
      setStatus('error');
    } finally {
      setSubmitting(false);
      setStatus('idle');
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="card p-6 animate-pulse space-y-4">
          <div className="h-8 w-1/3 bg-stone-200 dark:bg-stone-700 rounded" />
          <div className="h-10 bg-stone-200 dark:bg-stone-700 rounded" />
          <div className="h-24 bg-stone-200 dark:bg-stone-700 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white mb-6">
        Edit Item
      </h1>
      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5 shadow-lg">
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            className="input"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Description *</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="input min-h-[100px] resize-none"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Category *</label>
            <select name="category" value={form.category} onChange={handleChange} className="input" required>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Size *</label>
            <input name="size" value={form.size} onChange={handleChange} className="input" required />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Condition *</label>
          <select name="condition" value={form.condition} onChange={handleChange} className="input" required>
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">New Image (optional)</label>
          <div className="border-2 border-dashed border-stone-300 dark:border-stone-600 rounded-xl p-6 text-center hover:border-brand-400 dark:hover:border-brand-500 transition-colors">
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" id="edit-file-upload" />
            <label htmlFor="edit-file-upload" className="cursor-pointer block">
              <span className="text-sm text-stone-500 dark:text-stone-400">{form.image ? form.image.name : 'Click to upload new image'}</span>
            </label>
          </div>
        </div>
        {status === 'error' && (
          <p className="text-sm text-red-600 dark:text-red-400 -mt-2">
            Upload rejected. Please use a photo of clothing (e.g. shirt, jeans, dress).
          </p>
        )}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {submitting ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                {status === 'analyzing' ? 'Analyzing image...' : 'Saving...'}
              </>
            ) : (
              'Save Changes'
            )}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
