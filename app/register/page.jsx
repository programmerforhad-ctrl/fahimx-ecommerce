'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function RegisterPage() {
  const { signUp } = useAuth();
  const { t, pick } = useLanguage();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await signUp(email, password, fullName);
    setLoading(false);
    if (error) setError(error.message);
    else setDone(true);
  };

  if (done) {
    return (
      <div className="max-w-sm mx-auto px-4 py-16 text-center">
        <p className="mb-4">
          {pick('Account created! Check your email to confirm, then log in.', 'অ্যাকাউন্ট তৈরি হয়েছে! ইমেইল কনফার্ম করে লগইন করুন।')}
        </p>
        <Link href="/login" className="underline">{t('login')}</Link>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold mb-6">{t('register')}</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input required placeholder={t('fullName')} value={fullName} onChange={(e) => setFullName(e.target.value)} className="border border-black/20 px-3 py-2" />
        <input required type="email" placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} className="border border-black/20 px-3 py-2" />
        <input required type="password" minLength={6} placeholder={pick('Password (min 6 chars)', 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)')} value={password} onChange={(e) => setPassword(e.target.value)} className="border border-black/20 px-3 py-2" />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={loading} className="bg-black text-white py-2.5 font-medium disabled:opacity-50">
          {t('register')}
        </button>
      </form>
      <p className="text-sm mt-4">
        {pick('Already have an account?', 'অ্যাকাউন্ট আছে?')}{' '}
        <Link href="/login" className="underline">{t('login')}</Link>
      </p>
    </div>
  );
}
