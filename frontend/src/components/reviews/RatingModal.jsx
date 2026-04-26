import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { submitReview } from '../../services/supabaseService';
import { X, Star, Loader2, CheckCircle2 } from 'lucide-react';

export default function RatingModal({ booking, onClose, onSuccess }) {
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError(t('review.selectRating', 'Please select a star rating.'));
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await submitReview({
        bookingId: booking.id,
        workerId: booking.worker_profile_id || booking.worker_id,
        rating,
        comment,
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError(t('review.submitError', 'Failed to submit review. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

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
        initial={{ opacity: 0, scale: 0.95, y: 20 }} 
        animate={{ opacity: 1, scale: 1, y: 0 }} 
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-md bg-surface-50 dark:bg-surface-900 rounded-3xl shadow-2xl overflow-hidden border border-surface-200 dark:border-surface-800"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
              {t('review.rateWorker', 'Rate Worker')}
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-xl transition-colors">
              <X className="w-5 h-5 text-surface-400" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm border border-red-200 dark:border-red-900/50">
              {error}
            </div>
          )}

          <div className="text-center mb-6">
            <img 
              src={booking.worker?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.worker?.id}`} 
              alt="" 
              className="w-20 h-20 rounded-full mx-auto mb-3 border-4 border-white dark:border-surface-800 shadow-lg object-cover" 
            />
            <h4 className="font-semibold text-surface-900 dark:text-white text-lg">{booking.worker?.name}</h4>
            <p className="text-sm text-surface-500">{booking.service_title}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="flex justify-center gap-2 mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="p-1 transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star 
                    className={`w-10 h-10 transition-colors ${
                      star <= (hoveredRating || rating) 
                        ? 'text-amber-500 fill-amber-500' 
                        : 'text-surface-300 dark:text-surface-700'
                    }`} 
                  />
                </button>
              ))}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-2">
                {t('review.leaveComment', 'Leave a comment (Optional)')}
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('review.commentPlaceholder', 'How was the service? Would you recommend this worker?')}
                rows={4}
                className="input-field py-3 resize-none"
              />
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting || rating === 0}
              className="w-full btn-primary py-3.5 flex items-center justify-center gap-2"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> {t('review.submit', 'Submit Review')}</>}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
