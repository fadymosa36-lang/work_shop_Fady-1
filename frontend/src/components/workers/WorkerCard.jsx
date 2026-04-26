import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { MapPin, Clock, CheckCircle2, Star, Zap } from 'lucide-react';
import StarRating from '../reviews/StarRating';

export default function WorkerCard({ worker, index = 0 }) {
  const { t } = useTranslation();
  const cardRef = useRef(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    setRotateX(-y * 8);
    setRotateY(x * 8);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.1s ease-out',
      }}
      className="group"
    >
      <div className="card-hover p-5 h-full flex flex-col relative overflow-hidden">
        {/* Featured badge */}
        {worker.isFeatured && (
          <div className="absolute top-3 end-3 z-10">
            <span className="badge bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] shadow-lg">
              <Zap className="w-3 h-3 me-1" />
              {t('workerProfile.featured')}
            </span>
          </div>
        )}

        {/* Top section */}
        <div className="flex items-start gap-4 mb-4">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 shadow-md">
              <img
                src={worker.avatar}
                alt={worker.name}
                className="w-full h-full object-cover"
              />
            </div>
            {worker.isAvailable && (
              <div className="absolute -bottom-1 -end-1 w-5 h-5 bg-success-500 rounded-full border-2 border-white dark:border-surface-800 flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="font-semibold text-surface-900 dark:text-white truncate">
                {worker.name}
              </h3>
              {worker.isVerified && (
                <CheckCircle2 className="w-4 h-4 text-primary-500 flex-shrink-0" />
              )}
            </div>
            <p className="text-sm text-surface-500 dark:text-surface-400 mb-1.5">{worker.title}</p>
            <div className="flex items-center gap-1 text-xs text-surface-400">
              <MapPin className="w-3 h-3" />
              <span>{worker.location.city}, {worker.location.country}</span>
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center justify-between mb-3">
          <StarRating rating={worker.rating} count={worker.reviewCount} size={14} />
          <div className="flex items-center gap-1 text-xs text-surface-400">
            <Clock className="w-3 h-3" />
            <span>{worker.responseTime} min</span>
          </div>
        </div>

        {/* Skills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {worker.skills.slice(0, 3).map(skill => (
            <span key={skill} className="badge-primary text-[10px]">
              {skill}
            </span>
          ))}
          {worker.skills.length > 3 && (
            <span className="badge bg-surface-100 dark:bg-surface-700 text-surface-500 dark:text-surface-400 text-[10px]">
              +{worker.skills.length - 3}
            </span>
          )}
        </div>

        {/* Bottom */}
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-surface-100 dark:border-surface-700/50">
          <div>
            <span className="text-lg font-bold text-surface-900 dark:text-white">
              {worker.hourlyRate}
            </span>
            <span className="text-sm text-surface-400 ms-1">
              {worker.currency}{t('topWorkers.perHour')}
            </span>
          </div>
          <div className="flex gap-2">
            <Link
              to={`/worker/${worker.id}`}
              className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors px-3 py-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20"
            >
              {t('topWorkers.viewProfile')}
            </Link>
            <Link
              to={`/booking/${worker.id}`}
              className="text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 px-3 py-1.5 rounded-lg shadow-sm transition-all hover:shadow-md"
            >
              {t('topWorkers.bookNow')}
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
