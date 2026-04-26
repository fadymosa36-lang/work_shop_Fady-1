import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Search, MapPin, ArrowRight, Star, Users, Briefcase,
  CheckCircle, ChevronRight, Shield, Zap, Clock,
  TrendingUp, Award
} from 'lucide-react';
import WorkerCard from '../components/workers/WorkerCard';
import { CATEGORIES, PLATFORM_STATS, CITIES } from '../utils/constants';
import { getFeaturedWorkers as sbGetFeaturedWorkers } from '../services/supabaseService';
import { useAuth } from '../context/AuthContext';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

function AnimatedCounter({ value, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    const num = parseInt(value.replace(/[^0-9]/g, ''));
    const duration = 2000;
    const step = num / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= num) {
        setCount(num);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}{suffix}
    </span>
  );
}

export default function Landing() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isLoading: authLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [featuredWorkers, setFeaturedWorkers] = useState([]);

  useEffect(() => {
    if (!authLoading) {
      sbGetFeaturedWorkers().then(workers => {
        const formatted = (workers || []).map(w => ({
          id: w.id, name: w.profile?.name || w.title, title: w.title,
          avatar: w.profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${w.id}`,
          category: w.category, rating: w.rating_average || 0, reviewCount: w.rating_count || 0,
          completedJobs: w.completed_jobs, hourlyRate: w.hourly_rate, currency: w.currency,
          responseTime: w.response_time, location: { city: w.city || '', country: w.country || '' }, 
          skills: Array.isArray(w.skills) ? w.skills : (typeof w.skills === 'string' ? w.skills.split(',') : []),
          isVerified: w.is_verified, isFeatured: w.is_featured, isAvailable: w.is_available ?? true,
        }));
        setFeaturedWorkers(formatted);
      }).catch(() => {});
    }
  }, [authLoading]);

  const suggestions = [
    'Plumber', 'Electrician', 'Painter', 'Carpenter', 'Cleaner', 'AC Repair'
  ];

  const filteredSuggestions = suggestions.filter(s =>
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearch = () => {
    navigate(`/search?q=${searchQuery}&city=${searchLocation}`);
  };

  // We are now fetching featuredWorkers from the API, so we don't need MOCK_WORKERS here

  return (
    <div className="min-h-screen">
      {/* ===== HERO SECTION ===== */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-surface-950 via-surface-900 to-primary-950">
          {/* Animated orbs */}
          <div className="absolute top-20 start-10 w-72 h-72 bg-primary-500/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 end-10 w-96 h-96 bg-accent-500/15 rounded-full blur-3xl animate-float-slow" />
          <div className="absolute top-1/2 start-1/3 w-64 h-64 bg-primary-400/10 rounded-full blur-3xl animate-float animation-delay-400" />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 w-full">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="text-center max-w-4xl mx-auto"
          >
            {/* Badge */}
            <motion.div variants={fadeUp} className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-300 text-sm font-medium">
                <Zap className="w-4 h-4" />
                #1 Workers Platform in MENA
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeUp}
              className="text-4xl sm:text-5xl md:text-7xl font-display font-bold text-white mb-6 leading-tight"
            >
              {t('hero.title')}{' '}
              <span className="relative">
                <span className="gradient-text">{t('hero.titleHighlight')}</span>
                <motion.svg
                  className="absolute -bottom-2 start-0 w-full"
                  viewBox="0 0 200 12"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 1, duration: 1, ease: "easeInOut" }}
                >
                  <motion.path
                    d="M2 8 C50 2, 150 2, 198 8"
                    stroke="url(#gradient)"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="gradient">
                      <stop offset="0%" stopColor="#5c7cfa" />
                      <stop offset="100%" stopColor="#ff9800" />
                    </linearGradient>
                  </defs>
                </motion.svg>
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              className="text-lg md:text-xl text-surface-300 mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              {t('hero.subtitle')}
            </motion.p>

            {/* Search Bar */}
            <motion.div
              variants={fadeUp}
              className="max-w-2xl mx-auto"
            >
              <div className="relative flex flex-col sm:flex-row gap-2 p-2 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 shadow-2xl">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    placeholder={t('hero.searchPlaceholder')}
                    className="w-full ps-12 pe-4 py-3.5 bg-white/10 rounded-xl text-white placeholder:text-surface-400 focus:outline-none focus:bg-white/15 transition-colors"
                  />
                  {/* Suggestions Dropdown */}
                  {showSuggestions && searchQuery && filteredSuggestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute start-0 end-0 top-full mt-2 bg-surface-800/95 backdrop-blur-xl rounded-xl border border-surface-700/50 shadow-2xl overflow-hidden z-20"
                    >
                      {filteredSuggestions.map(suggestion => (
                        <button
                          key={suggestion}
                          onClick={() => { setSearchQuery(suggestion); setShowSuggestions(false); }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-surface-200 hover:bg-primary-500/10 hover:text-white transition-colors text-start"
                        >
                          <Search className="w-4 h-4 text-surface-500" />
                          {suggestion}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>

                {/* Location Input */}
                <div className="relative flex-shrink-0 sm:w-44">
                  <MapPin className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                  <select
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    className="w-full ps-12 pe-4 py-3.5 bg-white/10 rounded-xl text-white appearance-none focus:outline-none focus:bg-white/15 transition-colors cursor-pointer"
                  >
                    <option value="" className="bg-surface-800">{t('hero.locationPlaceholder')}</option>
                    {CITIES.map(city => (
                      <option key={city} value={city} className="bg-surface-800">{city}</option>
                    ))}
                  </select>
                </div>

                {/* Search Button */}
                <button
                  onClick={handleSearch}
                  className="btn-primary py-3.5 px-8 rounded-xl text-sm sm:text-base"
                >
                  <Search className="w-5 h-5 sm:me-2" />
                  <span className="hidden sm:inline">{t('hero.searchButton')}</span>
                </button>
              </div>

              {/* Popular Searches */}
              <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                <span className="text-xs text-surface-400">{t('hero.popularSearches')}</span>
                {['Plumber', 'Electrician', 'Painter', 'AC Repair'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-surface-300 hover:bg-white/10 hover:text-white transition-all"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={fadeUp}
              className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto"
            >
              {[
                { icon: Users, value: PLATFORM_STATS.workers, label: t('hero.stats.workers') },
                { icon: CheckCircle, value: PLATFORM_STATS.bookings, label: t('hero.stats.bookings') },
                { icon: MapPin, value: PLATFORM_STATS.cities, label: t('hero.stats.cities') },
                { icon: Star, value: PLATFORM_STATS.rating, label: t('hero.stats.rating') },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  className="text-center"
                >
                  <stat.icon className="w-5 h-5 text-primary-400 mx-auto mb-2" />
                  <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                    <AnimatedCounter value={stat.value} suffix={stat.value.includes('+') ? '+' : ''} />
                  </div>
                  <div className="text-xs text-surface-400">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-white dark:from-surface-950" />
      </section>

      {/* ===== CATEGORIES SECTION ===== */}
      <section className="section bg-white dark:bg-surface-950">
        <div className="container-custom">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-12"
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-display font-bold text-surface-900 dark:text-white mb-3">
              {t('categories.title')}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-surface-500 dark:text-surface-400 max-w-lg mx-auto">
              {t('categories.subtitle')}
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={stagger}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4"
          >
            {CATEGORIES.map((cat, i) => (
              <motion.button
                key={cat.id}
                variants={fadeUp}
                onClick={() => navigate(`/search?category=${cat.id}`)}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`group relative p-5 rounded-2xl border transition-all duration-300 ${
                  activeCategory === cat.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-glow'
                    : 'border-surface-200 dark:border-surface-700/50 bg-surface-50 dark:bg-surface-800/50 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-card'
                }`}
              >
                <div className="text-3xl mb-3">{cat.icon}</div>
                <p className="text-sm font-semibold text-surface-700 dark:text-surface-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {t(cat.nameKey)}
                </p>
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-500/5 to-accent-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="section mesh-bg">
        <div className="container-custom">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-display font-bold text-surface-900 dark:text-white mb-3">
              {t('howItWorks.title')}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-surface-500 dark:text-surface-400">
              {t('howItWorks.subtitle')}
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-3 gap-8 relative"
          >
            {/* Connecting line */}
            <div className="hidden md:block absolute top-16 start-[15%] end-[15%] h-0.5 bg-gradient-to-r from-primary-500/20 via-primary-500 to-primary-500/20" />

            {[
              { icon: Search, step: '01', ...JSON.parse(`{"title": "${t('howItWorks.step1.title')}", "desc": "${t('howItWorks.step1.desc')}"}`) },
              { icon: Clock, step: '02', ...JSON.parse(`{"title": "${t('howItWorks.step2.title')}", "desc": "${t('howItWorks.step2.desc')}"}`) },
              { icon: CheckCircle, step: '03', ...JSON.parse(`{"title": "${t('howItWorks.step3.title')}", "desc": "${t('howItWorks.step3.desc')}"}`) },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="relative text-center"
              >
                <div className="relative inline-flex mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/25 relative z-10">
                    <item.icon className="w-8 h-8 text-white" />
                  </div>
                  <span className="absolute -top-2 -end-2 w-8 h-8 rounded-full bg-accent-500 flex items-center justify-center text-white text-xs font-bold shadow-lg z-20">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-surface-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-surface-500 dark:text-surface-400 text-sm max-w-xs mx-auto">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== TOP RATED WORKERS ===== */}
      <section className="section bg-white dark:bg-surface-950">
        <div className="container-custom">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="flex items-end justify-between mb-10"
          >
            <div>
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-display font-bold text-surface-900 dark:text-white mb-2">
                {t('topWorkers.title')}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-surface-500 dark:text-surface-400">
                {t('topWorkers.subtitle')}
              </motion.p>
            </div>
            <motion.div variants={fadeUp}>
              <Link
                to="/search"
                className="hidden sm:flex items-center gap-2 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
              >
                {t('dashboard.viewAll')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredWorkers.map((worker, i) => (
            <WorkerCard key={worker.id} worker={worker} index={i} />
          ))}
        </div>

          <div className="sm:hidden mt-6 text-center">
            <Link to="/search" className="btn-outline text-sm">
              {t('dashboard.viewAll')}
              <ArrowRight className="w-4 h-4 ms-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== TRUST SECTION ===== */}
      <section className="section mesh-bg">
        <div className="container-custom">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              { icon: Shield, title: 'Verified Workers', desc: 'Every worker goes through identity verification and skill assessment' },
              { icon: Award, title: 'Quality Guaranteed', desc: 'If you\'re not satisfied, we\'ll make it right or give you a full refund' },
              { icon: TrendingUp, title: 'Growing Network', desc: 'Join our rapidly expanding community of professionals across MENA' },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="card-glass p-8 text-center hover:shadow-glass-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary-500/10 dark:bg-primary-500/20 flex items-center justify-center mx-auto mb-5">
                  <item.icon className="w-7 h-7 text-primary-500" />
                </div>
                <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-surface-500 dark:text-surface-400">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="section relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900" />
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />

        <div className="relative container-custom text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-5xl font-display font-bold text-white mb-4">
              {t('cta.title')}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-primary-100 mb-8 max-w-lg mx-auto">
              {t('cta.subtitle')}
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-primary-700 bg-white hover:bg-primary-50 shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5 transition-all"
              >
                {t('cta.clientBtn')}
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-white border-2 border-white/30 hover:bg-white/10 transform hover:-translate-y-0.5 transition-all"
              >
                {t('cta.workerBtn')}
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
