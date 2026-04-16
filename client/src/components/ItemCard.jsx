import { Link } from 'react-router-dom';
import { getImageUrl } from '../lib/api';

export default function ItemCard({ item, index = 0 }) {
  const imageUrl = getImageUrl(item?.image);
  const delay = Math.min(index, 5) * 75;
  return (
    <Link
      to={`/item/${item._id}`}
      className="card-hover group block animate-fade-in opacity-0"
      style={{ animationFillMode: 'forwards', animationDelay: `${delay}ms` }}
    >
      <div className="aspect-square bg-stone-100 dark:bg-stone-800 overflow-hidden relative">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-400 dark:text-stone-500 group-hover:scale-105 transition-transform duration-300">
            <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20"><path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" /></svg>
          </div>
        )}
        <span className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm text-xs font-medium text-stone-600 dark:text-stone-400 shadow-sm transition-transform group-hover:scale-105">
          {item.condition}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display font-semibold text-stone-900 dark:text-white line-clamp-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors duration-200">
          {item.title}
        </h3>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-0.5">{item.category} • Size {item.size}</p>
        {item.owner?.name && (
          <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">by {item.owner.name}</p>
        )}
      </div>
    </Link>
  );
}
