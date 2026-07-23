'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import StarRating from '@/components/StarRating';
import ProductCard from '@/components/ProductCard';
import { Heart } from 'lucide-react';

export default function ProductDetailPage({ params }) {
  const { id } = params;
  const { t, pick } = useLanguage();
  const { addItem } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const { data: p } = await supabase.from('products').select('*').eq('id', id).single();
    setProduct(p);
    if (p?.colors?.length) setColor(p.colors[0]);
    if (p?.sizes?.length) setSize(p.sizes[0]);
    if (p) {
      const { data: rel } = await supabase
        .from('products')
        .select('*')
        .eq('category_id', p.category_id)
        .neq('id', p.id)
        .eq('is_active', true)
        .limit(4);
      setRelated(rel || []);
    }
    const { data: rv } = await supabase
      .from('reviews')
      .select('*')
      .eq('product_id', id)
      .order('created_at', { ascending: false });
    setReviews(rv || []);

    if (user) {
      const { data: wl } = await supabase
        .from('wishlist')
        .select('*')
        .eq('product_id', id)
        .eq('customer_id', user.id)
        .maybeSingle();
      setIsWishlisted(!!wl);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  if (!product) return <div className="max-w-6xl mx-auto px-4 py-10">{pick('Loading...', 'লোড হচ্ছে...')}</div>;

  const name = pick(product.name_en, product.name_bn);
  const description = pick(product.description_en, product.description_bn);
  const hasDiscount = product.discount_price && product.discount_price < product.price;

  const toggleWishlist = async () => {
    if (!user) return router.push('/login');
    if (isWishlisted) {
      await supabase.from('wishlist').delete().eq('product_id', id).eq('customer_id', user.id);
      setIsWishlisted(false);
    } else {
      await supabase.from('wishlist').insert({ product_id: id, customer_id: user.id });
      setIsWishlisted(true);
    }
  };

  const handleAddToCart = () => {
    addItem(product, { color, size, qty });
  };

  const handleBuyNow = () => {
    addItem(product, { color, size, qty });
    router.push('/checkout');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.name.trim() || !reviewForm.comment.trim()) return;
    setSubmitting(true);
    await supabase.from('reviews').insert({
      product_id: id,
      customer_name: reviewForm.name.trim(),
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment.trim(),
    });
    setReviewForm({ name: '', rating: 5, comment: '' });
    setSubmitting(false);
    load();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="aspect-square bg-black/5 mb-3 overflow-hidden">
            {product.images?.[activeImg] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.images[activeImg]} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center opacity-40">No Image</div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-16 h-16 border ${activeImg === i ? 'border-black' : 'border-black/10'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold mb-2">{name}</h1>
          <StarRating value={product.rating_avg} count={product.rating_count} />
          <div className="flex items-center gap-3 my-3">
            {hasDiscount ? (
              <>
                <span className="text-2xl font-bold">৳{product.discount_price}</span>
                <span className="line-through opacity-50">৳{product.price}</span>
              </>
            ) : (
              <span className="text-2xl font-bold">৳{product.price}</span>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div className="mb-3">
              <p className="text-sm font-medium mb-1">{t('color')}</p>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`px-3 py-1 border text-sm ${color === c ? 'border-black bg-black text-white' : 'border-black/20'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes?.length > 0 && (
            <div className="mb-3">
              <p className="text-sm font-medium mb-1">{t('size')}</p>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`px-3 py-1 border text-sm ${size === s ? 'border-black bg-black text-white' : 'border-black/20'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mb-4">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="border border-black/20 w-8 h-8">-</button>
            <span className="w-8 text-center">{qty}</span>
            <button onClick={() => setQty((q) => q + 1)} className="border border-black/20 w-8 h-8">+</button>
          </div>

          {product.stock <= 0 ? (
            <p className="text-red-600 font-medium mb-4">{t('outOfStock')}</p>
          ) : (
            <div className="flex gap-3 mb-4">
              <button onClick={handleAddToCart} className="flex-1 border border-black py-2.5 font-medium">
                {t('addToCart')}
              </button>
              <button onClick={handleBuyNow} className="flex-1 bg-black text-white py-2.5 font-medium">
                {t('buyNow')}
              </button>
            </div>
          )}

          <button onClick={toggleWishlist} className="flex items-center gap-2 text-sm">
            <Heart size={18} fill={isWishlisted ? 'var(--color-primary)' : 'none'} />
            {t('wishlist')}
          </button>

          <div className="mt-6">
            <h2 className="font-bold mb-1">{t('description')}</h2>
            <p className="text-sm opacity-80 whitespace-pre-line">{description}</p>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold mb-4">{t('reviews')} ({reviews.length})</h2>
        <form onSubmit={submitReview} className="border border-black/10 p-4 mb-6 max-w-lg flex flex-col gap-3">
          <p className="font-medium">{t('writeReview')}</p>
          <input
            placeholder={t('fullName')}
            value={reviewForm.name}
            onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
            className="border border-black/20 px-3 py-2 text-sm"
            required
          />
          <select
            value={reviewForm.rating}
            onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
            className="border border-black/20 px-3 py-2 text-sm"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} ★</option>
            ))}
          </select>
          <textarea
            placeholder={pick('Your review', 'আপনার মতামত')}
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            className="border border-black/20 px-3 py-2 text-sm"
            rows={3}
            required
          />
          <button disabled={submitting} className="bg-black text-white py-2 font-medium">
            {t('submit')}
          </button>
        </form>

        <div className="flex flex-col gap-4 max-w-lg">
          {reviews.map((r) => (
            <div key={r.id} className="border-b border-black/10 pb-3">
              <div className="flex items-center justify-between">
                <p className="font-medium">{r.customer_name}</p>
                <StarRating value={r.rating} size={13} />
              </div>
              <p className="text-sm opacity-80 mt-1">{r.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold mb-4">{pick('Related Products', 'সম্পর্কিত পণ্য')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
