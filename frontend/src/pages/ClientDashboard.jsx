import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getBookings, getBookingStats, getFeaturedWorkers, getUnreadNotificationCount, getUnreadMessageCounts } from '../services/supabaseService';
import WorkerCard from '../components/workers/WorkerCard';
import ChatModal from '../components/chat/ChatModal';
import RatingModal from '../components/reviews/RatingModal';
import NotificationDropdown from '../components/ui/NotificationDropdown';
import { BookingTrendChart, StatusDonutChart, Sparkline } from '../components/charts/D3Charts';
import {
  Search, Calendar, CheckCircle, Clock, Star,
  ArrowRight, TrendingUp, MapPin, Briefcase, Bell,
  Activity, Zap, ArrowUpRight, ChevronRight, Loader2, MessageSquare
} from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

const statusConfig = {
  pending: { class: 'status-pending', icon: Clock, color: '#f59e0b' },
  accepted: { class: 'status-accepted', icon: CheckCircle, color: '#22c55e' },
  in_progress: { class: 'status-in-progress', icon: TrendingUp, color: '#3b82f6' },
  completed: { class: 'status-completed', icon: CheckCircle, color: '#10b981' },
  cancelled: { class: 'status-cancelled', icon: Clock, color: '#ef4444' },
};

export default function ClientDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, in_progress: 0, completed: 0, cancelled: 0, totalSpent: 0 });
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeChat, setActiveChat] = useState(null);
  const [ratingBooking, setRatingBooking] = useState(null);
  const [unreadMessages, setUnreadMessages] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsData, statsData, workersData, unreadMsgs, unreadNotifs] = await Promise.all([
          getBookings({ role: 'client', limit: 5 }),
          getBookingStats('client'),
          getFeaturedWorkers(),
          getUnreadMessageCounts(),
          getUnreadNotificationCount(),
        ]);
        setBookings(bookingsData || []);
        setStats(statsData || stats);
        setUnreadMessages(unreadMsgs || {});
        setUnreadCount(unreadNotifs || 0);
        
        if (workersData) {
          const workers = (workersData || []).slice(0, 4).map(w => ({
            id: w.id, name: w.profile?.name || w.title, title: w.title,
            avatar: w.profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${w.id}`,
            category: w.category, rating: w.rating_average || 0, reviewCount: w.rating_count || 0,
            completedJobs: w.completed_jobs, responseTime: w.response_time,
            location: { city: w.city || '', country: w.country || '' }, skills: w.skills || [],
            isVerified: w.is_verified, isFeatured: w.is_featured, isAvailable: w.is_available ?? true,
          }));
          setRecommended(workers);
        }
        if (nRes.status === 'fulfilled') setUnreadCount(nRes.value || 0);
      } catch {}
      setLoading(false);
    };

    fetchData();

    // Polling every 5 seconds for Real-Time updates
    const interval = setInterval(async () => {
      try {
        const bRes = await getBookings({ role: 'client', limit: 5 });
        if (bRes) setBookings(bRes);
        const sRes = await getBookingStats('client');
        if (sRes) setStats(sRes);
      } catch {}
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.morning');
    if (hour < 17) return t('dashboard.afternoon');
    return t('dashboard.evening');
  };

  const statCards = [
    { label: t('dashboard.activeBookings'), value: stats.pending + stats.accepted + stats.in_progress, icon: Calendar, color: 'text-primary-500', bg: 'bg-primary-500/10', sparkColor: '#5c7cfa' },
    { label: t('dashboard.completed'), value: stats.completed, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10', sparkColor: '#22c55e' },
    { label: t('dashboard.pendingReviews'), value: stats.pending, icon: Star, color: 'text-amber-500', bg: 'bg-amber-500/10', sparkColor: '#f59e0b' },
  ];

  const statusData = [
    { label: 'Completed', value: stats.completed, color: '#22c55e' },
    { label: 'In Progress', value: stats.in_progress, color: '#3b82f6' },
    { label: 'Pending', value: stats.pending, color: '#f59e0b' },
    { label: 'Cancelled', value: stats.cancelled, color: '#ef4444' },
  ];

  if (loading) {
    return <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-surface-900 dark:text-white">
              Good {getGreeting()}, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-surface-500 mt-1 flex items-center gap-2"><Activity className="w-4 h-4 text-green-500" /><span>Here's your real-time overview</span></p>
          </div>
          <div className="flex items-center gap-3">
            <NotificationDropdown />
            <button onClick={() => navigate('/search')} className="btn-primary flex items-center gap-2"><Search className="w-4 h-4" />{t('dashboard.quickSearch')}</button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <motion.div key={i} variants={fadeUp} className="card p-5 hover:shadow-card-hover transition-all group">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}><stat.icon className={`w-5 h-5 ${stat.color}`} /></div>
                <Sparkline data={[1,3,2,4,2,3,stat.value || 1]} color={stat.sparkColor} />
              </div>
              <p className="text-2xl font-bold text-surface-900 dark:text-white tabular-nums">
                {stat.isCurrency ? `${stat.value.toLocaleString()} EGP` : stat.value}
              </p>
              <p className="text-xs text-surface-500 mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Charts + Bookings */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} className="card p-6">
            <h2 className="font-semibold text-surface-900 dark:text-white mb-1">Booking Status</h2>
            <p className="text-xs text-surface-400 mb-6">Current distribution</p>
            <div className="flex justify-center mb-4"><StatusDonutChart data={statusData} size={160} /></div>
            <div className="grid grid-cols-2 gap-2">{statusData.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-xs"><div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-surface-400">{item.label}</span><span className="font-semibold text-surface-700 dark:text-surface-200 ms-auto">{item.value}</span></div>
            ))}</div>
          </motion.div>

          <div className="lg:col-span-2">
            <motion.div initial="hidden" animate="visible" variants={fadeUp}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-surface-900 dark:text-white">{t('dashboard.recentBookings')}</h2>
                <Link to="/search" className="text-sm text-primary-600 dark:text-primary-400 font-medium flex items-center gap-1 hover:gap-2 transition-all">{t('dashboard.viewAll')} <ArrowRight className="w-4 h-4" /></Link>
              </div>
              {bookings.length === 0 ? (
                <div className="card p-12 text-center">
                  <Calendar className="w-12 h-12 text-surface-300 mx-auto mb-3" />
                  <p className="text-surface-500 mb-4">{t('dashboard.noBookings')}</p>
                  <button onClick={() => navigate('/search')} className="btn-primary">Find a Worker</button>
                </div>
              ) : (
                <div className="space-y-3">{bookings.map((booking, i) => {
                  const status = statusConfig[booking.status] || statusConfig.pending;
                  return (
                    <motion.div key={booking.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="card p-4 flex items-center gap-4 hover:shadow-card-hover transition-all cursor-pointer group">
                      <div className="relative">
                        <img src={booking.worker?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.worker?.id}`} alt="" className="w-12 h-12 rounded-xl object-cover bg-surface-200 dark:bg-surface-700" />
                        <div className="absolute -bottom-1 -end-1 w-4 h-4 rounded-full border-2 border-white dark:border-surface-800" style={{ backgroundColor: status.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-surface-900 dark:text-white text-sm truncate">{booking.service_title}</p>
                        <p className="text-xs text-surface-500 truncate">{booking.worker?.name} • {new Date(booking.scheduled_date).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`badge text-[10px] ${status.class}`}>{t(`status.${booking.status}`)}</span>
                        {(booking.status === 'accepted' || booking.status === 'in_progress') && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); setActiveChat(booking); setUnreadMessages(prev => ({...prev, [booking.id]: 0})); }} 
                            className="relative p-1.5 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
                          >
                            <MessageSquare className="w-4 h-4" />
                            {unreadMessages[booking.id] > 0 && (
                              <span className="absolute -top-1 -end-1 w-3.5 h-3.5 rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-surface-800">
                                {unreadMessages[booking.id] > 9 ? '9+' : unreadMessages[booking.id]}
                              </span>
                            )}
                          </button>
                        )}
                        {booking.status === 'completed' && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); setRatingBooking(booking); }} 
                            className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
                            title="Rate Worker"
                          >
                            <Star className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-surface-300 group-hover:text-primary-500 transition-all" />
                    </motion.div>
                  );
                })}</div>
              )}
            </motion.div>
          </div>
        </div>

        {/* Recommendations */}
        {recommended.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mt-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-surface-900 dark:text-white flex items-center gap-2">{t('dashboard.recommendations')}</h2>
                <p className="text-xs text-surface-400 mt-0.5">Top workers for you</p>
              </div>
              <Link to="/search" className="text-sm text-primary-600 dark:text-primary-400 font-medium flex items-center gap-1">{t('dashboard.viewAll')} <ArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recommended.map((worker, i) => <WorkerCard key={worker.id} worker={worker} index={i} />)}
            </div>
          </motion.div>
        )}

        {/* Chat & Rating Modals */}
        <AnimatePresence>
          {activeChat && <ChatModal booking={activeChat} onClose={() => setActiveChat(null)} />}
          {ratingBooking && <RatingModal booking={ratingBooking} onClose={() => setRatingBooking(null)} onSuccess={() => setRatingBooking(null)} />}
        </AnimatePresence>
      </div>
    </div>
  );
}
