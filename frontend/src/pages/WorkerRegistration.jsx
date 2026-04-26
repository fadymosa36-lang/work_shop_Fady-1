import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { createWorkerProfile } from '../services/supabaseService';
import {
  ArrowRight, ArrowLeft, CheckCircle2, Briefcase, MapPin,
  Clock, DollarSign, FileText, Wrench, Star, Sparkles, Check
} from 'lucide-react';

const CATEGORIES = [
  { slug: 'plumbing', icon: '🔧', label: 'Plumbing', label_ar: 'سباكة' },
  { slug: 'electrical', icon: '⚡', label: 'Electrical', label_ar: 'كهرباء' },
  { slug: 'painting', icon: '🎨', label: 'Painting', label_ar: 'دهان' },
  { slug: 'carpentry', icon: '🪚', label: 'Carpentry', label_ar: 'نجارة' },
  { slug: 'cleaning', icon: '🧹', label: 'Cleaning', label_ar: 'تنظيف' },
  { slug: 'ac_repair', icon: '❄️', label: 'AC Repair', label_ar: 'صيانة تكييف' },
  { slug: 'moving', icon: '🚚', label: 'Moving', label_ar: 'نقل أثاث' },
  { slug: 'gardening', icon: '🌿', label: 'Gardening', label_ar: 'حدائق' },
  { slug: 'welding', icon: '🔩', label: 'Welding', label_ar: 'لحام' },
  { slug: 'tiling', icon: '🏗️', label: 'Tiling', label_ar: 'بلاط' },
];

const steps = ['category', 'details', 'pricing', 'availability'];

export default function WorkerRegistration() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    category: '', title: '', bio: '', skills: '', experience: 1,
    hourlyRate: 100, currency: 'EGP', city: '', country: 'Egypt',
    workingDays: ['Sun','Mon','Tue','Wed','Thu'],
    workStart: '09:00', workEnd: '18:00',
  });

  const update = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const canProceed = () => {
    switch (currentStep) {
      case 0: return formData.category;
      case 1: return formData.title && formData.bio && formData.skills;
      case 2: return formData.hourlyRate > 0 && formData.city && formData.country;
      case 3: return formData.workingDays.length > 0;
      default: return false;
    }
  };

  const toggleDay = (day) => {
    setFormData(prev => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter(d => d !== day)
        : [...prev.workingDays, day],
    }));
  };

  const handleSubmit = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      const skillsArr = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
      await createWorkerProfile({
        category: formData.category,
        title: formData.title,
        bio: formData.bio,
        skills: skillsArr,
        experience: Number(formData.experience),
        hourly_rate: Number(formData.hourlyRate),
        currency: formData.currency,
        city: formData.city,
        country: formData.country,
        is_available: true,
        working_hours_start: formData.workStart,
        working_hours_end: formData.workEnd,
        working_days: formData.workingDays,
      });
      navigate('/worker-dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepLabels = ['Category', 'Professional Info', 'Pricing & Location', 'Availability'];
  const stepIcons = [Briefcase, FileText, DollarSign, Clock];

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 pt-24 pb-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-500 to-amber-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-surface-900 dark:text-white">
                Create Worker Profile
              </h1>
              <p className="text-surface-500 text-sm">Set up your professional profile to start receiving jobs</p>
            </div>
          </div>
        </motion.div>

        {/* Progress */}
        <div className="my-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 start-[10%] end-[10%] h-0.5 bg-surface-200 dark:bg-surface-700" />
            <div className="absolute top-5 start-[10%] h-0.5 bg-primary-500 transition-all duration-500" style={{ width: `${(currentStep / (steps.length - 1)) * 80}%` }} />
            {steps.map((_, i) => {
              const Icon = stepIcons[i];
              return (
                <div key={i} className="relative z-10 flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    i < currentStep ? 'bg-primary-500 text-white' :
                    i === currentStep ? 'bg-primary-500 text-white shadow-glow' :
                    'bg-surface-100 dark:bg-surface-800 text-surface-400'
                  }`}>
                    {i < currentStep ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block ${
                    i === currentStep ? 'text-primary-600 dark:text-primary-400' : 'text-surface-400'
                  }`}>{stepLabels[i]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
            {error}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="card p-6 md:p-8">

            {/* Step 0: Category */}
            {currentStep === 0 && (
              <div>
                <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">What's your specialty?</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {CATEGORIES.map(cat => (
                    <button key={cat.slug} onClick={() => update('category', cat.slug)}
                      className={`p-4 rounded-xl border-2 text-start transition-all ${
                        formData.category === cat.slug
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-lg shadow-primary-500/20'
                          : 'border-surface-200 dark:border-surface-700 hover:border-surface-300'
                      }`}>
                      <span className="text-2xl">{cat.icon}</span>
                      <p className="text-sm font-semibold mt-2 text-surface-900 dark:text-white">{cat.label}</p>
                      <p className="text-xs text-surface-400">{cat.label_ar}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Details */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold text-surface-900 dark:text-white">Professional Details</h2>
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Professional Title</label>
                  <input type="text" value={formData.title} onChange={e => update('title', e.target.value)} className="input-field" placeholder="e.g., Master Plumber" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Bio</label>
                  <textarea value={formData.bio} onChange={e => update('bio', e.target.value)} rows={3} className="input-field" placeholder="Tell clients about your experience..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Skills (comma-separated)</label>
                  <input type="text" value={formData.skills} onChange={e => update('skills', e.target.value)} className="input-field" placeholder="Pipe Repair, Water Heaters, Drain Cleaning" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Years of Experience</label>
                  <input type="number" value={formData.experience} onChange={e => update('experience', e.target.value)} min="0" max="50" className="input-field w-32" />
                </div>
              </div>
            )}

            {/* Step 2: Pricing & Location */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold text-surface-900 dark:text-white">Pricing & Location</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Hourly Rate</label>
                    <input type="number" value={formData.hourlyRate} onChange={e => update('hourlyRate', e.target.value)} min="1" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Currency</label>
                    <select value={formData.currency} onChange={e => update('currency', e.target.value)} className="input-field">
                      {['EGP','SAR','AED','JOD','KWD','TND','USD'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Country</label>
                    <select value={formData.country} onChange={e => update('country', e.target.value)} className="input-field">
                      {['Egypt','Saudi Arabia','UAE','Jordan','Lebanon','Tunisia'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">City</label>
                    <input type="text" value={formData.city} onChange={e => update('city', e.target.value)} className="input-field" placeholder="Cairo" />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Availability */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold text-surface-900 dark:text-white">Set Your Availability</h2>
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-3">Working Days</label>
                  <div className="flex flex-wrap gap-2">
                    {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => (
                      <button key={day} onClick={() => toggleDay(day)} type="button"
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                          formData.workingDays.includes(day)
                            ? 'bg-primary-500 text-white shadow-md'
                            : 'bg-surface-100 dark:bg-surface-800 text-surface-500'
                        }`}>{day}</button>
                    ))}
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">Start Time</label>
                    <input type="time" value={formData.workStart} onChange={e => update('workStart', e.target.value)} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1.5">End Time</label>
                    <input type="time" value={formData.workEnd} onChange={e => update('workEnd', e.target.value)} className="input-field" />
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-5 border-t border-surface-100 dark:border-surface-700/50">
              <button onClick={() => setCurrentStep(s => s - 1)} disabled={currentStep === 0}
                className="flex items-center gap-2 text-sm font-medium text-surface-500 hover:text-surface-700 disabled:opacity-30 disabled:cursor-not-allowed">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              {currentStep < steps.length - 1 ? (
                <button onClick={() => setCurrentStep(s => s + 1)} disabled={!canProceed()} className="btn-primary">
                  Next <ArrowRight className="w-4 h-4 ms-2" />
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={!canProceed() || isSubmitting} className="btn-accent">
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Create Profile <CheckCircle2 className="w-4 h-4 ms-2" /></>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
