'use client';
import { Star } from 'lucide-react';

export default function StarRating({ value = 0, count, size = 16 }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          fill={n <= Math.round(value) ? 'var(--color-primary)' : 'none'}
          stroke="var(--color-primary)"
        />
      ))}
      {typeof count === 'number' && (
        <span className="text-xs opacity-70 ml-1">({count})</span>
      )}
    </div>
  );
}
