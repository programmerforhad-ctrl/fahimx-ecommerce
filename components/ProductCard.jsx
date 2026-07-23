'use client';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import StarRating from './StarRating';

export default function ProductCard({ product }) {
  const { pick, t } = useLanguage();
  const name = pick(product.name_en, product.name_bn);
  const hasDiscount = product.discount_price && product.discount_price < product.price;

  return (
    <Link
      href={`/products/${product.id}`}
      className="group border border-black/10 hover:border-black transition-colors flex flex-col"
    >
      <div className="aspect-square bg-black/5 overflow-hidden">
        {product.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[0]}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs opacity-40">
            No Image
          </div>
        )}
      </div>
      <div className="p-3 flex flex-col gap-1">
        <p className="text-sm font-medium line-clamp-2">{name}</p>
        <StarRating value={product.rating_avg} count={product.rating_count} size={13} />
        <div className="flex items-center gap-2 mt-1">
          {hasDiscount ? (
            <>
              <span className="font-semibold">৳{product.discount_price}</span>
              <span className="text-xs line-through opacity-50">৳{product.price}</span>
            </>
          ) : (
            <span className="font-semibold">৳{product.price}</span>
          )}
        </div>
        {product.stock <= 0 && (
          <span className="text-xs text-red-600">{t('outOfStock')}</span>
        )}
      </div>
    </Link>
  );
}
