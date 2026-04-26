import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getWorker as sbGetWorker, getWorkerReviews as sbGetWorkerReviews } from '../services/supabaseService';
import StarRating from '../components/reviews/StarRating';
import {
  MapPin, Clock, CheckCircle2, Calendar, Briefcase,
  Star, ArrowRight, Shield, MessageSquare, Heart, Share2, Zap, X, Loader2
} from 'lucide-react';

export default function WorkerProfile() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('about');
  const [lightboxImage, setLightboxImage] = useState(null);
  const [worker, setWorker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await sbGetWorker(id);
        setWorker(res);
        // Try fetching reviews (may not exist yet)
        try { const rRes = await sbGetWorkerReviews(id); setReviews(rRes || []); } catch {}
      } catch { }
      setLoading(false);
    };
    fetchData();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }
  if (!worker) {
    return <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex items-center justify-center"><p className="text-surface-500">Worker not found</p></div>;
  }

  const name = worker.profile?.name || worker.title;
  const avatar = worker.profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`;
  const tabs = [
    { id: 'about', label: t('workerProfile.about') },
    { id: 'portfolio', label: t('workerProfile.portfolio') },
    { id: 'reviews', label: t('workerProfile.reviews') },
  ];

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 pt-20 pb-12">
      <div className="relative h-48 md:h-64 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900">
          <div className="absolute top-0 end-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 start-0 w-48 h-48 bg-accent-500/10 rounded-full blur-3xl" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative -mt-16 mb-8">
          <div className="card p-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="relative flex-shrink-0 -mt-20 sm:-mt-16">
                <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-white dark:border-surface-800 shadow-xl bg-gradient-to-br from-primary-100 to-primary-200">
                  <img src={avatar} alt={name} className="w-full h-full object-cover" />
                </div>
                {worker.is_available && (
                  <div className="absolute -bottom-1 -end-1 w-7 h-7 bg-green-500 rounded-xl border-3 border-white dark:border-surface-800 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-white rounded-full" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-2xl font-display font-bold text-surface-900 dark:text-white">{name}</h1>
                      {worker.is_verified && <span className="badge-primary text-[10px]"><CheckCircle2 className="w-3 h-3 me-1" />{t('workerProfile.verified')}</span>}
                      {worker.is_featured && <span className="badge bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px]"><Zap className="w-3 h-3 me-1" />{t('workerProfile.featured')}</span>}
                    </div>
                    <p className="text-surface-500 mb-2">{worker.title}</p>
                    <div className="flex items-center gap-4 text-sm text-surface-400">
                      <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {worker.city}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {worker.experience} yrs exp</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-surface-100 dark:border-surface-700/50">
                  <StarRating rating={worker.rating_average || 0} count={worker.rating_count || 0} />
                  <div className="flex items-center gap-1.5 text-sm text-surface-500"><Briefcase className="w-4 h-4" /><span className="font-semibold text-surface-700 dark:text-white">{worker.completed_jobs}</span>{t('workerProfile.completedJobs')}</div>
                  <div className="flex items-center gap-1.5 text-sm text-surface-500"><Clock className="w-4 h-4" /><span className="font-semibold text-surface-700 dark:text-white">{worker.response_time}</span>{t('workerProfile.minutesAvg')}</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex gap-1 mb-6 p-1 rounded-xl bg-surface-100 dark:bg-surface-800">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-white dark:bg-surface-700 shadow-sm text-surface-900 dark:text-white' : 'text-surface-500 hover:text-surface-700'}`}>
                  {tab.label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {activeTab === 'about' && (
                  <div className="space-y-6">
                    <div className="card p-6"><h3 className="font-semibold text-surface-900 dark:text-white mb-3">{t('workerProfile.about')}</h3><p className="text-surface-600 dark:text-surface-300 leading-relaxed">{worker.bio}</p></div>
                    <div className="card p-6"><h3 className="font-semibold text-surface-900 dark:text-white mb-3">{t('workerProfile.skills')}</h3><div className="flex flex-wrap gap-2">{(worker.skills || []).map(skill => <span key={skill} className="badge-primary">{skill}</span>)}</div></div>
                  </div>
                )}
                {activeTab === 'portfolio' && (
                  <div>{(worker.portfolio || []).length > 0 ? (
                    <div className="grid sm:grid-cols-2 gap-4">{worker.portfolio.map((item, i) => (
                      <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card overflow-hidden cursor-pointer group" onClick={() => setLightboxImage(item.image)}>
                        <div className="h-48 overflow-hidden"><img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /></div>
                        <div className="p-4"><h4 className="font-semibold text-surface-900 dark:text-white text-sm">{item.title}</h4><p className="text-xs text-surface-500 mt-1">{item.description}</p></div>
                      </motion.div>
                    ))}</div>
                  ) : <div className="card p-12 text-center"><Briefcase className="w-12 h-12 text-surface-300 mx-auto mb-3" /><p className="text-surface-500">No portfolio items yet</p></div>}</div>
                )}
                {activeTab === 'reviews' && (
                  <div className="space-y-4">
                    {reviews.length > 0 ? reviews.map((review, i) => (
                      <motion.div key={review._id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card p-5">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-surface-200 dark:bg-surface-700 flex items-center justify-center text-sm font-bold">{(review.reviewer?.name || 'U')[0]}</div>
                          <div><p className="font-semibold text-sm text-surface-900 dark:text-white">{review.reviewer?.name || 'Anonymous'}</p><p className="text-xs text-surface-400">{new Date(review.created_at).toLocaleDateString()}</p></div>
                        </div>
                        <StarRating rating={review.rating} size={14} showValue={false} />
                        <p className="text-sm text-surface-600 dark:text-surface-300 mt-2">{review.comment}</p>
                      </motion.div>
                    )) : <div className="card p-12 text-center"><Star className="w-12 h-12 text-surface-300 mx-auto mb-3" /><p className="text-surface-500">No reviews yet</p></div>}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div>
            <div className="card p-6 sticky top-24">
              <div className="text-center mb-4">
                <div className="text-3xl font-bold text-surface-900 dark:text-white">{worker.hourly_rate} <span className="text-lg text-surface-400">{worker.currency}</span></div>
                <p className="text-sm text-surface-500">{t('topWorkers.perHour')}</p>
              </div>
              <Link to={`/booking/${worker.id}`} className="btn-primary w-full py-3.5 mb-3">{t('workerProfile.bookWorker')}<ArrowRight className="w-5 h-5 ms-2" /></Link>
              <button className="btn-outline w-full py-3"><MessageSquare className="w-4 h-4 me-2" />Send Message</button>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-surface-100 dark:border-surface-700/50"><span className="text-surface-500">{t('workerProfile.responseTime')}</span><span className="font-semibold text-surface-900 dark:text-white">{worker.response_time} min</span></div>
                <div className="flex items-center justify-between py-2 border-b border-surface-100 dark:border-surface-700/50"><span className="text-surface-500">Experience</span><span className="font-semibold text-surface-900 dark:text-white">{worker.experience} years</span></div>
                <div className="flex items-center justify-between py-2"><span className="text-surface-500">{t('workerProfile.completedJobs')}</span><span className="font-semibold text-surface-900 dark:text-white">{worker.completed_jobs}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {lightboxImage && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightboxImage(null)} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
            <button className="absolute top-4 end-4 p-2 text-white hover:bg-white/10 rounded-xl"><X className="w-6 h-6" /></button>
            <img src={lightboxImage} alt="Portfolio" className="max-w-full max-h-[90vh] rounded-2xl" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
