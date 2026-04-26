import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getWorker as sbGetWorker, createBooking as sbCreateBooking } from '../services/supabaseService';
import StarRating from '../components/reviews/StarRating';
import {
  ArrowRight, ArrowLeft, CheckCircle2, Calendar, Clock,
  MapPin, FileText, CreditCard, Check, Briefcase, PartyPopper, Loader2
} from 'lucide-react';

const steps = ['service', 'datetime', 'location', 'review'];

export default function BookingPage() {
  const { t } = useTranslation();
  const { workerId } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    serviceTitle: '', description: '', date: '', time: '', address: '', city: '', notes: '', clientPhone: '',
  });

  useEffect(() => {
    const fetchWorker = async () => {
      try {
        const res = await sbGetWorker(workerId);
        setWorker(res);
      } catch {
        setError('Worker not found');
      } finally {
        setLoading(false);
      }
    };
    fetchWorker();
  }, [workerId]);

  const update = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const canProceed = () => {
    switch (currentStep) {
      case 0: return formData.serviceTitle && formData.description && formData.clientPhone;
      case 1: return formData.date && formData.time;
      case 2: return formData.address && formData.city;
      case 3: return true;
      default: return false;
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');
    try {
      await sbCreateBooking({
        worker_id: worker.user_id,
        worker_profile_id: worker.id,
        service_title: formData.serviceTitle,
        scheduled_date: formData.date,
        scheduled_time: formData.time,
        address: formData.address,
        city: formData.city,
        estimated_price: worker?.hourly_rate || 0,
        currency: worker?.currency || 'EGP',
        client_phone: formData.clientPhone,
        notes: formData.notes,
      });
      setIsSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepLabels = [t('booking.step1'), t('booking.step2'), t('booking.step3'), t('booking.step4')];
  const stepIcons = [FileText, Calendar, MapPin, CreditCard];

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex items-center justify-center px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', duration: 0.6 }} className="card p-10 text-center max-w-md w-full">
          <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: 0.2, duration: 0.5 }} className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <PartyPopper className="w-10 h-10 text-green-500" />
          </motion.div>
          <h2 className="text-2xl font-display font-bold text-surface-900 dark:text-white mb-2">{t('booking.success')}</h2>
          <p className="text-surface-500 mb-8">{t('booking.successMsg')}</p>
          <div className="flex gap-3">
            <button onClick={() => navigate('/client-dashboard')} className="btn-primary flex-1">Go to Dashboard</button>
            <button onClick={() => navigate('/search')} className="btn-outline flex-1">Browse More</button>
          </div>
        </motion.div>
      </div>
    );
  }

  const workerName = worker?.profile?.name || worker?.title || 'Worker';
  const workerAvatar = worker?.profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${workerId}`;

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-surface-900 dark:text-white mb-2">{t('booking.title')}</h1>
          <p className="text-surface-500 mb-8">Book {workerName} for your project</p>
        </motion.div>

        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">{error}</div>}

        {/* Progress Steps */}
        <div className="mb-10">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 start-[10%] end-[10%] h-0.5 bg-surface-200 dark:bg-surface-700" />
            <div className="absolute top-5 start-[10%] h-0.5 bg-primary-500 transition-all duration-500" style={{ width: `${(currentStep / (steps.length - 1)) * 80}%` }} />
            {steps.map((_, i) => {
              const Icon = stepIcons[i];
              const isComplete = i < currentStep;
              const isCurrent = i === currentStep;
              return (
                <div key={i} className="relative z-10 flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isComplete ? 'bg-primary-500 text-white' : isCurrent ? 'bg-primary-500 text-white shadow-glow' : 'bg-surface-100 dark:bg-surface-800 text-surface-400'}`}>
                    {isComplete ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block ${isCurrent ? 'text-primary-600 dark:text-primary-400' : isComplete ? 'text-surface-700 dark:text-surface-200' : 'text-surface-400'}`}>{stepLabels[i]}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="card p-6">
                {currentStep === 0 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-semibold text-surface-900 dark:text-white">{t('booking.step1')}</h2>
                    <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">{t('booking.serviceTitle')}</label><input type="text" value={formData.serviceTitle} onChange={e => update('serviceTitle', e.target.value)} className="input-field" placeholder="e.g., Fix Kitchen Sink" /></div>
                    <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Your Phone Number</label><input type="tel" value={formData.clientPhone} onChange={e => update('clientPhone', e.target.value)} className="input-field" placeholder="e.g., 01xxxxxxxxx" required /></div>
                    <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">{t('booking.description')}</label><textarea value={formData.description} onChange={e => update('description', e.target.value)} rows={4} className="input-field" placeholder="Describe what you need done..." /></div>
                  </div>
                )}
                {currentStep === 1 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-semibold text-surface-900 dark:text-white">{t('booking.step2')}</h2>
                    <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">{t('booking.selectDate')}</label><input type="date" value={formData.date} onChange={e => update('date', e.target.value)} className="input-field" /></div>
                    <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">{t('booking.selectTime')}</label>
                      <select value={formData.time} onChange={e => update('time', e.target.value)} className="input-field"><option value="">Choose time...</option>
                        {['9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM'].map(time => <option key={time} value={time}>{time}</option>)}
                      </select>
                    </div>
                  </div>
                )}
                {currentStep === 2 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-semibold text-surface-900 dark:text-white">{t('booking.step3')}</h2>
                    <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">{t('booking.address')}</label><input type="text" value={formData.address} onChange={e => update('address', e.target.value)} className="input-field" placeholder="Street address" /></div>
                    <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">{t('booking.city')}</label><input type="text" value={formData.city} onChange={e => update('city', e.target.value)} className="input-field" placeholder="City" /></div>
                    <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">{t('booking.notes')}</label><textarea value={formData.notes} onChange={e => update('notes', e.target.value)} rows={3} className="input-field" placeholder="Any additional info..." /></div>
                  </div>
                )}
                {currentStep === 3 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-semibold text-surface-900 dark:text-white">{t('booking.step4')}</h2>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between py-3 border-b border-surface-100 dark:border-surface-700/50"><span className="text-surface-500">Service</span><span className="font-semibold text-surface-900 dark:text-white">{formData.serviceTitle}</span></div>
                      <div className="flex justify-between py-3 border-b border-surface-100 dark:border-surface-700/50"><span className="text-surface-500">Date & Time</span><span className="font-semibold text-surface-900 dark:text-white">{formData.date} at {formData.time}</span></div>
                      <div className="flex justify-between py-3 border-b border-surface-100 dark:border-surface-700/50"><span className="text-surface-500">Location</span><span className="font-semibold text-surface-900 dark:text-white">{formData.address}, {formData.city}</span></div>
                      <div className="flex justify-between py-3 border-b border-surface-100 dark:border-surface-700/50"><span className="text-surface-500">{t('booking.estimatedPrice')}</span><span className="text-xl font-bold text-primary-600 dark:text-primary-400">{worker?.hourly_rate} {worker?.currency}</span></div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between mt-8 pt-5 border-t border-surface-100 dark:border-surface-700/50">
                  <button onClick={() => setCurrentStep(s => s - 1)} disabled={currentStep === 0} className="flex items-center gap-2 text-sm font-medium text-surface-500 hover:text-surface-700 disabled:opacity-30 disabled:cursor-not-allowed">
                    <ArrowLeft className="w-4 h-4" /> {t('booking.back')}
                  </button>
                  {currentStep < steps.length - 1 ? (
                    <button onClick={() => setCurrentStep(s => s + 1)} disabled={!canProceed()} className="btn-primary">{t('booking.next')} <ArrowRight className="w-4 h-4 ms-2" /></button>
                  ) : (
                    <button onClick={handleSubmit} disabled={isSubmitting} className="btn-accent">
                      {isSubmitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>{t('booking.confirm')} <CheckCircle2 className="w-4 h-4 ms-2" /></>}
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Worker sidebar */}
          <div>
            <div className="card p-5 sticky top-24">
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-surface-100 dark:border-surface-700/50">
                <img src={workerAvatar} alt={workerName} className="w-14 h-14 rounded-xl bg-surface-200" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-semibold text-surface-900 dark:text-white">{workerName}</h3>
                    {worker?.isVerified && <CheckCircle2 className="w-4 h-4 text-primary-500" />}
                  </div>
                  <p className="text-xs text-surface-500">{worker?.title}</p>
                  <StarRating rating={worker?.rating_average || 0} size={12} count={worker?.rating_count || 0} />
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-surface-500">Rate</span><span className="font-semibold text-surface-900 dark:text-white">{worker?.hourly_rate} {worker?.currency}/hr</span></div>
                <div className="flex justify-between"><span className="text-surface-500">Response</span><span className="font-semibold text-surface-900 dark:text-white">{worker?.response_time} min</span></div>
                <div className="flex justify-between"><span className="text-surface-500">Jobs</span><span className="font-semibold text-surface-900 dark:text-white">{worker?.completed_jobs}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
