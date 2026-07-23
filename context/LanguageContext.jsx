'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext(null);

const STRINGS = {
  home: { en: 'Home', bn: 'হোম' },
  allProducts: { en: 'All Products', bn: 'সব পণ্য' },
  categories: { en: 'Categories', bn: 'ক্যাটাগরি' },
  search: { en: 'Search products...', bn: 'পণ্য খুঁজুন...' },
  cart: { en: 'Cart', bn: 'কার্ট' },
  login: { en: 'Login', bn: 'লগইন' },
  register: { en: 'Register', bn: 'রেজিস্টার' },
  logout: { en: 'Logout', bn: 'লগআউট' },
  myOrders: { en: 'My Orders', bn: 'আমার অর্ডার' },
  wishlist: { en: 'Wishlist', bn: 'উইশলিস্ট' },
  addToCart: { en: 'Add to Cart', bn: 'কার্টে যোগ করুন' },
  buyNow: { en: 'Buy Now', bn: 'এখনই কিনুন' },
  outOfStock: { en: 'Out of Stock', bn: 'স্টক নেই' },
  price: { en: 'Price', bn: 'মূল্য' },
  color: { en: 'Color', bn: 'রঙ' },
  size: { en: 'Size', bn: 'সাইজ' },
  description: { en: 'Description', bn: 'বিবরণ' },
  reviews: { en: 'Reviews', bn: 'রিভিউ' },
  writeReview: { en: 'Write a review', bn: 'রিভিউ লিখুন' },
  submit: { en: 'Submit', bn: 'জমা দিন' },
  checkout: { en: 'Checkout', bn: 'চেকআউট' },
  fullName: { en: 'Full Name', bn: 'আপনার নাম' },
  mobile: { en: 'Mobile Number', bn: 'মোবাইল নাম্বার' },
  address: { en: 'Delivery Address', bn: 'ঠিকানা' },
  district: { en: 'District', bn: 'জেলা' },
  areaThana: { en: 'Area/Thana', bn: 'এলাকা/থানা' },
  orderNotes: { en: 'Order Notes (Optional)', bn: 'অর্ডার নোট (ঐচ্ছিক)' },
  email: { en: 'Email (Optional)', bn: 'ইমেইল (ঐচ্ছিক)' },
  placeOrder: { en: 'Place Order', bn: 'অর্ডার কনফার্ম করুন' },
  cashOnDelivery: { en: 'Cash on Delivery', bn: 'ক্যাশ অন ডেলিভারি' },
  subtotal: { en: 'Subtotal', bn: 'সাবটোটাল' },
  deliveryCharge: { en: 'Delivery Charge', bn: 'ডেলিভারি চার্জ' },
  total: { en: 'Total', bn: 'সর্বমোট' },
  orderConfirmed: { en: 'Order Confirmed!', bn: 'অর্ডার কনফার্ম হয়েছে!' },
  admin: { en: 'Admin Panel', bn: 'অ্যাডমিন প্যানেল' },
};

export function LanguageProvider({ children, defaultLang = 'bn' }) {
  const [lang, setLang] = useState(defaultLang);

  useEffect(() => {
    const saved = typeof window !== 'undefined' && localStorage.getItem('lang');
    if (saved) setLang(saved);
  }, []);

  const toggleLang = () => {
    const next = lang === 'bn' ? 'en' : 'bn';
    setLang(next);
    if (typeof window !== 'undefined') localStorage.setItem('lang', next);
  };

  const t = (key) => STRINGS[key]?.[lang] ?? key;
  const pick = (obj_en, obj_bn) => (lang === 'bn' ? obj_bn : obj_en);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
