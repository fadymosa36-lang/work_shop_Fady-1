import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getWorkerByUserId, getBookings, getBookingStats, getUnreadNotificationCount, toggleWorkerAvailability, acceptBooking, rejectBooking, updateWorkerProfile, updateProfile } from '../services/supabaseService';
import { StatusDonutChart, Sparkline } from '../components/charts/D3Charts';
import {
  Wallet, Briefcase, Star, Clock, TrendingUp, CheckCircle,
  XCircle, Calendar, ArrowUpRight, MessageSquare, Bell,
  Zap, Users, Activity, Loader2, MapPin, AlignLeft,
  User as UserIcon, Phone, DollarSign, FileText, Save, X
} from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

/* ───── Booking Details Modal ───── */
function BookingDetailsModal({ booking, onClose, onAccept, onReject }) {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      
      {/* Modal */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg bg-surface-50 dark:bg-surface-900 rounded-3xl shadow-2xl overflow-hidden border border-surface-200 dark:border-surface-800"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary-500" />
              Service Request
            </h3>
            <span className="px-3 py-1 text-xs font-bold bg-amber-500/10 text-amber-500 rounded-full">PENDING</span>
          </div>

          <div className="space-y-6">
            {/* Client Info */}
            <div className="flex items-center gap-4 bg-white dark:bg-surface-800 p-4 rounded-2xl border border-surface-100 dark:border-surface-700">
              <img src={booking.client?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.client?.id}`} alt="" className="w-14 h-14 rounded-xl bg-surface-200" />
              <div>
                <h4 className="font-semibold text-surface-900 dark:text-white text-lg">{booking.client?.name}</h4>
                <div className="flex items-center gap-3 mt-1 text-sm text-surface-500">
                  <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(booking.scheduled_date).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {booking.city || booking.client?.city || 'Cairo'}</span>
                </div>
                {booking.client_phone && (
                  <p className="flex items-center gap-2 mt-2 text-sm font-semibold text-primary-600 dark:text-primary-400">
                    <Phone className="w-4 h-4" /> {booking.client_phone}
                  </p>
                )}
              </div>
            </div>

            {/* Service Details */}
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">Type of Service</p>
                <p className="font-medium text-surface-900 dark:text-white bg-white dark:bg-surface-800 p-3 rounded-xl border border-surface-100 dark:border-surface-700">
                  {booking.service_title || 'General Maintenance'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">Job Description</p>
                <div className="bg-white dark:bg-surface-800 p-4 rounded-xl border border-surface-100 dark:border-surface-700">
                  <p className="text-surface-700 dark:text-surface-300 text-sm leading-relaxed">
                    {booking.client_message || 'No specific description provided by the client.'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">Pricing Estimate</p>
                <p className="font-bold text-primary-600 dark:text-primary-400 text-xl">
                  {booking.estimated_price} {booking.currency}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex gap-3">
            <button onClick={() => { onReject(booking.id); onClose(); }} className="flex-1 py-3.5 rounded-xl border border-red-200 dark:border-red-900/30 text-red-500 font-semibold hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
              Reject
            </button>
            <button onClick={() => { onAccept(booking.id); onClose(); }} className="flex-1 py-3.5 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 shadow-lg shadow-green-500/25 transition-all">
              Accept Request
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ───── Edit Profile Modal ───── */
function EditProfileModal({ profile, user, onClose, onUpdate }) {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    title: profile?.title || '',
    bio: profile?.bio || '',
    hourlyRate: profile?.hourlyRate || 0,
    city: profile?.location?.city || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Update User data (Name, Phone)
      await updateProfile(user.id, { 
        name: formData.name, 
        phone: formData.phone 
      });
      
      // Update Worker Profile data
      await updateWorkerProfile({
        title: formData.title,
        bio: formData.bio,
        hourly_rate: formData.hourlyRate,
        city: formData.city
      });

      onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg bg-surface-50 dark:bg-surface-900 rounded-3xl shadow-2xl overflow-hidden border border-surface-200 dark:border-surface-800">
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-primary-500" />
              Edit Profile
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-xl transition-colors">
              <X className="w-5 h-5 text-surface-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">Full Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-field py-2.5" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">Phone Number</label>
                <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="input-field py-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">Professional Title</label>
              <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="input-field py-2.5" placeholder="e.g. Master Carpenter" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">Hourly Rate (EGP)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                  <input type="number" value={formData.hourlyRate} onChange={e => setFormData({...formData, hourlyRate: e.target.value})} className="input-field py-2.5 ps-9" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">City</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                  <input type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="input-field py-2.5 ps-9" required />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-1">Professional Bio</label>
              <textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} rows={3} className="input-field py-2.5" placeholder="Describe your experience and skills..." />
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full py-3.5 mt-4 rounded-xl bg-primary-500 text-white font-semibold hover:bg-primary-600 shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center gap-2">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save Changes</>}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

export default function WorkerDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isAvailable, setIsAvailable] = useState(true);
  const [profile, setProfile] = useState(null);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [activeBookings, setActiveBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, cancelled: 0, in_progress: 0, totalSpent: 0 });
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showEditProfile, setShowEditProfile] = useState(false);

  const fetchData = async () => {
      try {
        const [pRes, pbRes, abRes, sRes, nRes] = await Promise.allSettled([
          getWorkerByUserId(user.id),
          getBookings({ role: 'worker', status: 'pending' }),
          getBookings({ role: 'worker', status: 'accepted,in_progress' }),
          getBookingStats('worker'),
          getUnreadNotificationCount(),
        ]);
        if (pRes.status === 'fulfilled' && pRes.value) {
          setProfile(pRes.value);
          setIsAvailable(pRes.value.is_available ?? true);
        }
        if (pbRes.status === 'fulfilled') setPendingBookings(pbRes.value || []);
        if (abRes.status === 'fulfilled') setActiveBookings(abRes.value || []);
        if (sRes.status === 'fulfilled') setStats(sRes.value || stats);
        if (nRes.status === 'fulfilled') setUnreadCount(nRes.value || 0);
      } catch {}
      setLoading(false);
    };

    useEffect(() => {
      fetchData();

    // Polling every 5 seconds for Real-Time updates
    const interval = setInterval(async () => {
      try {
        const pbRes = await getBookings({ role: 'worker', status: 'pending' });
        if (pbRes) setPendingBookings(pbRes);
        const abRes = await getBookings({ role: 'worker', status: 'accepted,in_progress' });
        if (abRes) setActiveBookings(abRes);
        const sRes = await getBookingStats('worker');
        if (sRes) setStats(sRes);
      } catch {}
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleToggleAvailability = async () => {
    const newVal = !isAvailable;
    setIsAvailable(newVal);
    try { await toggleWorkerAvailability(newVal); } catch { setIsAvailable(!newVal); }
  };

  const handleAccept = async (id) => {
    try {
      await acceptBooking(id, 'Accepted! I will be there.');
      setPendingBookings(prev => prev.filter(b => b.id !== id));
      fetchData(); // instantly refresh the data to show it in active jobs
    } catch {}
  };

  const handleReject = async (id) => {
    try {
      await rejectBooking(id, 'Sorry, I am not available at this time.');
      setPendingBookings(prev => prev.filter(b => b.id !== id));
    } catch {}
  };

  const statCards = [
    { label: t('dashboard.worker.totalEarnings'), value: `${stats.totalSpent?.toLocaleString() || 0} EGP`, icon: Wallet, color: 'text-green-500', bg: 'bg-green-500/10', sparkColor: '#22c55e' },
    { label: t('dashboard.worker.completedJobs'), value: stats.completed || profile?.completed_jobs || 0, icon: Briefcase, color: 'text-primary-500', bg: 'bg-primary-500/10', sparkColor: '#5c7cfa' },
    { label: t('dashboard.worker.avgRating'), value: profile?.rating_average?.toFixed(1) || '0.0', icon: Star, color: 'text-amber-500', bg: 'bg-amber-500/10', sparkColor: '#f59e0b' },
    { label: t('dashboard.worker.responseTime'), value: `${profile?.response_time || 30} min`, icon: Clock, color: 'text-violet-500', bg: 'bg-violet-500/10', sparkColor: '#8b5cf6' },
  ];

  const statusData = [
    { label: 'Completed', value: stats.completed || 0, color: '#22c55e' },
    { label: 'In Progress', value: stats.in_progress || 0, color: '#3b82f6' },
    { label: 'Pending', value: stats.pending || 0, color: '#f59e0b' },
    { label: 'Cancelled', value: stats.cancelled || 0, color: '#ef4444' },
  ];

  if (loading) {
    return <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-surface-900 dark:text-white">Worker Dashboard 🔧</h1>
            <p className="text-surface-500 mt-1 flex items-center gap-2"><Activity className="w-4 h-4 text-green-500" /> Welcome back, {user?.name?.split(' ')[0]}!</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <button className="relative p-2.5 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
              <Bell className="w-5 h-5 text-surface-500" />
              {unreadCount > 0 && <span className="absolute top-1 end-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{unreadCount}</span>}
            </button>
            {/* Availability Toggle */}
            <button onClick={handleToggleAvailability} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isAvailable ? 'bg-green-500 text-white shadow-lg shadow-green-500/25' : 'bg-surface-200 dark:bg-surface-700 text-surface-500'
            }`}>
              <div className={`w-2.5 h-2.5 rounded-full ${isAvailable ? 'bg-white animate-pulse' : 'bg-surface-400'}`} />
              {isAvailable ? t('dashboard.worker.available') : t('dashboard.worker.unavailable')}
            </button>
            <button 
              onClick={() => setShowEditProfile(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-sm font-semibold text-surface-700 dark:text-surface-200 hover:bg-surface-50 dark:hover:bg-surface-700 transition-all"
            >
              <UserIcon className="w-4 h-4 text-primary-500" />
              Edit Profile
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <motion.div key={i} variants={fadeUp} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}><stat.icon className={`w-5 h-5 ${stat.color}`} /></div>
                <Sparkline data={[1,2,3,4,5,6,7]} color={stat.sparkColor} />
              </div>
              <p className="text-2xl font-bold text-surface-900 dark:text-white tabular-nums">{stat.value}</p>
              <p className="text-xs text-surface-500 mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Incoming Requests */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div initial="hidden" animate="visible" variants={fadeUp}>
              <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> {t('dashboard.worker.incomingRequests')}
                {pendingBookings.length > 0 && <span className="badge-warning text-[10px]">{pendingBookings.length} new</span>}
              </h2>
              {pendingBookings.length === 0 ? (
                <div className="card p-10 text-center"><Calendar className="w-10 h-10 text-surface-300 mx-auto mb-3" /><p className="text-surface-500 text-sm">No pending requests</p></div>
              ) : (
                <div className="space-y-3">{pendingBookings.map((booking, i) => (
                  <motion.div key={booking._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} 
                    className="card p-5 cursor-pointer hover:border-primary-500/30 transition-colors group"
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <div className="flex items-start gap-4">
                      <img src={booking.client?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.client?.id}`} alt="" className="w-12 h-12 rounded-xl bg-surface-200" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold text-surface-900 dark:text-white group-hover:text-primary-500 transition-colors">{booking.service_title || 'General Maintenance'}</h4>
                          <span className="text-sm font-bold text-primary-600 dark:text-primary-400">{booking.estimated_price} {booking.currency}</span>
                        </div>
                        <p className="text-sm text-surface-500">{booking.client?.name} • {new Date(booking.scheduled_date).toLocaleDateString()}</p>
                        <p className="text-xs text-primary-500 font-medium mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          View full details <ArrowUpRight className="w-3 h-3" />
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}</div>
              )}
            </motion.div>

            {/* Active Jobs */}
            {activeBookings.length > 0 && (
              <motion.div initial="hidden" animate="visible" variants={fadeUp}>
                <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2"><Briefcase className="w-5 h-5 text-primary-500" /> {t('dashboard.worker.activeJobs')}</h2>
                <div className="space-y-3">{activeBookings.map((booking, i) => (
                  <div key={booking.id} className="card p-4 flex items-center gap-4">
                    <img src={booking.client?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.client?.id}`} alt="" className="w-10 h-10 rounded-xl bg-surface-200" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-surface-900 dark:text-white truncate">{booking.service_title}</p>
                      <p className="text-xs text-surface-500">{booking.client?.name} • {booking.scheduled_time}</p>
                    </div>
                    <span className="badge text-[10px] status-accepted">{t(`status.${booking.status}`)}</span>
                  </div>
                ))}</div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Distribution */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="card p-5">
              <h3 className="font-semibold text-surface-900 dark:text-white mb-1">Job Status</h3>
              <p className="text-xs text-surface-400 mb-4">Distribution</p>
              <div className="flex justify-center mb-4"><StatusDonutChart data={statusData} size={140} /></div>
              <div className="grid grid-cols-2 gap-2">{statusData.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs"><div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-surface-400">{item.label}</span><span className="font-semibold ms-auto">{item.value}</span></div>
              ))}</div>
            </motion.div>

            {/* Profile Completion */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="card p-5">
              <h3 className="font-semibold text-surface-900 dark:text-white mb-3">{t('dashboard.worker.profileCompletion')}</h3>
              {profile ? (
                <div>
                  <div className="flex justify-between text-xs mb-1.5"><span className="text-surface-400">Completion</span><span className="font-semibold text-surface-700 dark:text-surface-200">
                    {[profile.title, profile.bio, profile.skills?.length, profile.hourly_rate, profile.city].filter(Boolean).length * 20}%
                  </span></div>
                  <div className="h-2 rounded-full bg-surface-200 dark:bg-surface-700 overflow-hidden">
                    <div className="h-full rounded-full bg-primary-500 transition-all" style={{ width: `${[profile.title, profile.bio, profile.skills?.length, profile.hourly_rate, profile.city].filter(Boolean).length * 20}%` }} />
                  </div>
                </div>
              ) : <p className="text-xs text-surface-400">Set up your worker profile to start receiving jobs.</p>}
            </motion.div>
          </div>
        </div>
      </div>
      {/* Modals */}
      {selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onAccept={handleAccept}
          onReject={handleReject}
        />
      )}
      {showEditProfile && (
        <EditProfileModal
          profile={profile}
          user={user}
          onClose={() => setShowEditProfile(false)}
          onUpdate={fetchData}
        />
      )}
    </div>
  );
}
