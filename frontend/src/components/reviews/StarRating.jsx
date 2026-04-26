import { Star } from 'lucide-react';

export default function StarRating({ rating, size = 16, showValue = true, count }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} size={size} className="fill-amber-400 text-amber-400" />
        ))}
        {hasHalf && (
          <div className="relative">
            <Star size={size} className="text-surface-300 dark:text-surface-600" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star size={size} className="fill-amber-400 text-amber-400" />
            </div>
          </div>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} size={size} className="text-surface-300 dark:text-surface-600" />
        ))}
      </div>
      {showValue && (
        <span className="text-sm font-semibold text-surface-700 dark:text-surface-200">
          {rating.toFixed(1)}
        </span>
      )}
      {count !== undefined && (
        <span className="text-xs text-surface-400">({count})</span>
      )}
    </div>
  );
}
