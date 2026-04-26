import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { searchWorkers as sbSearchWorkers, getLocations as sbGetLocations } from '../services/supabaseService';
import WorkerCard from '../components/workers/WorkerCard';
import { CATEGORIES } from '../utils/constants';
import {
  Search, SlidersHorizontal, X, MapPin, Star, Grid3X3, List, Loader2, AlertTriangle
} from 'lucide-react';

export default function SearchResults() {
  const { t } = useTranslation();
  const { isLoading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [lowResultsMessage, setLowResultsMessage] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [locations, setLocations] = useState([]);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    country: searchParams.get('country') || '',
    city: searchParams.get('city') || '',
    minRating: searchParams.get('minRating') || '',
    sort: searchParams.get('sort') || 'relevance',
    available: 'true',
  });

  // Fetch locations for filter
  useEffect(() => {
    if (!authLoading) {
      sbGetLocations().then(locs => setLocations(locs || [])).catch(() => {});
    }
  }, [authLoading]);

  // Fetch workers
  useEffect(() => {
    if (authLoading) return;

    const fetchWorkers = async () => {
      setLoading(true);
      try {
        const params = {};
        if (filters.q) params.q = filters.q;
        if (filters.category) params.category = filters.category;
        if (filters.country) params.country = filters.country;
        if (filters.city) params.city = filters.city;
        if (filters.minRating) params.minRating = filters.minRating;
        if (filters.sort && filters.sort !== 'relevance') params.sort = filters.sort;
        if (filters.available) params.available = filters.available;

        const res = await sbSearchWorkers(params);
        setWorkers(res.workers || []);
        setTotal(res.total || 0);
        setLowResultsMessage(res.lowResultsMessage || null);
      } catch {
        setWorkers([]);
        setLowResultsMessage(null);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkers();
  }, [filters, authLoading]);

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    if (value) searchParams.set(key, value);
    else searchParams.delete(key);
    setSearchParams(searchParams);
  };

  const clearFilters = () => {
    setFilters({ q: '', category: '', country: '', city: '', minRating: '', sort: 'relevance', available: 'true' });
    setSearchParams({});
  };

  // Transform Supabase worker to card format
  const toCardFormat = (w) => ({
    id: w.id,
    name: w.profile?.name || w.title,
    title: w.title,
    avatar: w.profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${w.id}`,
    category: w.category,
    rating: w.rating_average || 0,
    reviewCount: w.rating_count || 0,
    completedJobs: w.completed_jobs || 0,
    hourlyRate: w.hourly_rate,
    currency: w.currency,
    responseTime: w.response_time || 30,
    location: { city: w.city || '', country: w.country || '' },
    skills: Array.isArray(w.skills) ? w.skills : (typeof w.skills === 'string' ? w.skills.split(',') : []),
    isVerified: w.is_verified || w.profile?.is_verified || false,
    isFeatured: w.is_featured || false,
    isAvailable: w.is_available ?? true,
  });

  const countryCities = locations.find(l => l.country === filters.country)?.cities || [];

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-surface-900 dark:text-white mb-4">{t('search.title')}</h1>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
              <input
                type="text"
                value={filters.q}
                onChange={(e) => updateFilter('q', e.target.value)}
                placeholder={t('hero.searchPlaceholder')}
                className="input-field ps-12 py-3.5"
              />
            </div>
            <button onClick={() => setShowFilters(!showFilters)} className={`btn-glass px-4 ${showFilters ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
              <SlidersHorizontal className="w-5 h-5" />
            </button>
          </div>
        </motion.div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-6">
              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-surface-900 dark:text-white">{t('search.filters')}</h3>
                  <button onClick={clearFilters} className="text-xs text-primary-500 font-medium">Clear all</button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-surface-500 mb-1.5">{t('search.category')}</label>
                    <select value={filters.category} onChange={e => updateFilter('category', e.target.value)} className="input-field text-sm py-2.5">
                      <option value="">All Categories</option>
                      {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {t(c.nameKey)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-surface-500 mb-1.5">Country</label>
                    <select value={filters.country} onChange={e => { updateFilter('country', e.target.value); updateFilter('city', ''); }} className="input-field text-sm py-2.5">
                      <option value="">All Countries</option>
                      {locations.map(l => <option key={l.country} value={l.country}>{l.country}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-surface-500 mb-1.5">City</label>
                    <select value={filters.city} onChange={e => updateFilter('city', e.target.value)} className="input-field text-sm py-2.5" disabled={!filters.country}>
                      <option value="">All Cities</option>
                      {countryCities.map(c => <option key={c.city} value={c.city}>{c.city} ({c.workerCount})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-surface-500 mb-1.5">{t('search.sortBy')}</label>
                    <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)} className="input-field text-sm py-2.5">
                      <option value="relevance">{t('search.relevance')}</option>
                      <option value="topRated">{t('search.topRated')}</option>
                      <option value="priceLow">{t('search.priceLow')}</option>
                      <option value="priceHigh">{t('search.priceHigh')}</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-surface-500">
            {loading ? <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Searching...</span> :
             `${total} workers found`}
          </p>
          <div className="flex gap-1">
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-500' : 'text-surface-400'}`}>
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-500' : 'text-surface-400'}`}>
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Low results warning */}
        {!loading && lowResultsMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400"
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{lowResultsMessage}</p>
          </motion.div>
        )}

        {/* Results */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="flex gap-4 mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-surface-200 dark:bg-surface-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-surface-200 dark:bg-surface-700 rounded w-3/4" />
                    <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-full mb-2" />
                <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : workers.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-16 text-center">
            <Search className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-surface-700 dark:text-surface-200 mb-2">{t('search.noResults')}</h3>
            <p className="text-surface-400 text-sm">Try different keywords or adjust your filters</p>
            <button onClick={clearFilters} className="btn-primary mt-6">Clear Filters</button>
          </motion.div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
            {workers.map((worker, i) => (
              <WorkerCard key={worker._id} worker={toCardFormat(worker)} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
