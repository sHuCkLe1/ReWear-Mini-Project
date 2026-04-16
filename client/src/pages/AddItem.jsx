import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';

const CATEGORIES = ['Shirt', 'Pants', 'Dress', 'Jacket', 'Sweater', 'Skirt', 'Shorts', 'Shoes', 'Accessories', 'Other'];
const CONDITIONS = ['Like New', 'Good', 'Fair', 'Worn'];

export default function AddItem() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'analyzing' | 'submitting' | 'error'
  const [analyzing, setAnalyzing] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    size: '',
    condition: '',
    image: null
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) setForm((f) => ({ ...f, image: file }));
    setStatus('idle');
  };

  const handleAnalyzeImage = async () => {
    if (!form.image) return;
    setAnalyzing(true);
    try {
      const fd = new FormData();
      fd.append('image', form.image);
      const { data } = await api.post('/items/analyze', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (data.isClothing && data.suggestedCategory) {
        setForm((f) => ({ ...f, category: data.suggestedCategory }));
        toast.success(`Detected: ${data.suggestedCategory}`);
      } else if (!data.isClothing) {
        toast.error('No clothing detected. Please upload a photo of clothing.');
        setForm((f) => ({ ...f, image: null }));
      }
    } catch {
      toast.error('Could not analyze image');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(form.image ? 'analyzing' : 'submitting');
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('size', form.size);
      fd.append('condition', form.condition);
      if (form.image) fd.append('image', form.image);
      setStatus('submitting');
      const { data } = await api.post('/items', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Item added!');
      navigate(`/item/${data._id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add item';
      toast.error(msg);
      setStatus('error');
    } finally {
      setLoading(false);
      setStatus('idle');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white mb-6">
        Add New Item
      </h1>
      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5 shadow-lg">
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            className="input"
            placeholder="e.g. Blue Denim Jacket"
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
            placeholder="Describe the item..."
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Category *</label>
            <select name="category" value={form.category} onChange={handleChange} className="input" required>
              <option value="">Select</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Size *</label>
            <input
              name="size"
              value={form.size}
              onChange={handleChange}
              className="input"
              placeholder="e.g. M, 32, 10"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Condition *</label>
          <select name="condition" value={form.condition} onChange={handleChange} className="input" required>
            <option value="">Select</option>
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Image</label>
          <div className="border-2 border-dashed border-stone-300 dark:border-stone-600 rounded-xl p-6 text-center hover:border-brand-400 dark:hover:border-brand-500 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer block">
              <svg className="w-10 h-10 mx-auto mb-2 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              <span className="text-sm text-stone-500 dark:text-stone-400">{form.image ? form.image.name : 'Click to upload image'}</span>
            </label>
            {form.image && (
              <button
                type="button"
                onClick={handleAnalyzeImage}
                disabled={analyzing}
                className="mt-3 text-sm text-brand-600 dark:text-brand-400 hover:underline disabled:opacity-70"
              >
                {analyzing ? 'Analyzing...' : '✨ AI: Suggest category'}
              </button>
            )}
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
            disabled={loading}
            className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                {status === 'analyzing' ? 'Analyzing image...' : 'Adding...'}
              </>
            ) : (
              'Add Item'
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
