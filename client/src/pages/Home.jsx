import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import ItemCard from '../components/ItemCard';
import { mainHero, men, female, kid } from '../images';

const audienceCards = [
  { src: men, title: 'Men', caption: 'Styles for every day', to: '/browse' },
  { src: female, title: 'Women', caption: 'Curated & sustainable', to: '/browse' },
  { src: kid, title: 'Kids', caption: 'Grows with them', to: '/browse' }
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/items/featured')
      .then(({ data }) => setFeatured(data))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero with Main.jpg */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-stone-50 to-earth-50 dark:from-stone-900 dark:via-stone-950 dark:to-stone-900">
        <div className="absolute inset-0 opacity-30 dark:opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-brand-400/40 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-earth-400/25 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div className="text-center lg:text-left order-2 lg:order-1">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 dark:text-white tracking-tight animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
                Swap Clothes.<br />
                <span className="text-brand-600 dark:text-brand-400">Save the Planet.</span>
              </h1>
              <p className="mt-6 text-lg text-stone-600 dark:text-stone-400 max-w-xl mx-auto lg:mx-0 animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '250ms' }}>
                Join the community clothing exchange. Give clothes a second life and discover unique pieces—all for free.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '400ms' }}>
                <Link to="/browse" className="btn-primary text-lg px-8 py-3 inline-flex items-center justify-center gap-2 hover:gap-3 transition-all">
                  Browse Items
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </Link>
                <Link to="/register" className="btn-secondary text-lg px-8 py-3 inline-flex items-center justify-center">
                  Join the Community
                </Link>
              </div>
            </div>
            <div className="order-1 lg:order-2 animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-stone-900/10 dark:shadow-black/40 ring-1 ring-stone-200/80 dark:ring-stone-700">
                <img
                  src={mainHero}
                  alt="Sustainable fashion and community clothing exchange"
                  className="w-full h-[280px] sm:h-[360px] lg:h-[420px] object-cover object-center"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by audience — men, female, kid */}
      <section className="bg-white dark:bg-stone-900 border-y border-stone-200 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white text-center mb-2">
            Something for everyone
          </h2>
          <p className="text-stone-500 dark:text-stone-400 text-center max-w-2xl mx-auto mb-10">
            Browse swaps for men, women, and kids—one community, less waste.
          </p>
          <div className="grid sm:grid-cols-3 gap-6">
            {audienceCards.map(({ src, title, caption, to }, i) => (
              <Link
                key={title}
                to={to}
                className="group card-hover overflow-hidden block animate-fade-in opacity-0"
                style={{ animationFillMode: 'forwards', animationDelay: `${i * 80}ms` }}
              >
                <div className="aspect-[4/5] overflow-hidden bg-stone-100 dark:bg-stone-800">
                  <img
                    src={src}
                    alt={title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="p-4 text-center">
                  <h3 className="font-display font-semibold text-stone-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {title}
                  </h3>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mt-0.5">{caption}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white mb-8">
          Fresh Arrivals
        </h2>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="aspect-square bg-stone-200 dark:bg-stone-700 animate-pulse" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded-lg animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
                  <div className="h-3 w-2/3 bg-stone-200 dark:bg-stone-700 rounded animate-pulse" style={{ animationDelay: `${i * 100 + 50}ms` }} />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {featured.map((item, i) => (
              <ItemCard key={item._id} item={item} index={i} />
            ))}
          </div>
        ) : (
          <p className="text-stone-500 dark:text-stone-400 text-center py-12">
            No items yet. Be the first to add one!
          </p>
        )}
        <div className="mt-10 text-center">
          <Link to="/browse" className="inline-flex items-center gap-2 text-brand-600 dark:text-brand-400 font-medium hover:gap-3 transition-all group">
            View all items
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-stone-100 dark:bg-stone-800/50 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 via-transparent to-earth-500/5" />
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white mb-4">
            Ready to declutter & discover?
          </h2>
          <p className="text-stone-600 dark:text-stone-400 mb-8 text-lg">
            Create an account to list your clothes and start exchanging with your community.
          </p>
          <Link to="/register" className="btn-primary inline-flex items-center gap-2 px-8 py-4 text-lg">
            Get Started
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </Link>
        </div>
      </section>
    </div>
  );
}
