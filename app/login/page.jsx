'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function LoginPage() {
  const { signIn } = useAuth();
  const { t, pick } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) setError(error.message);
    else router.push('/');
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold mb-6">{t('login')}</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input required type="email" placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} className="border border-black/20 px-3 py-2" />
        <input required type="password" placeholder={pick('Password', 'পাসওয়ার্ড')} value={password} onChange={(e) => setPassword(e.target.value)} className="border border-black/20 px-3 py-2" />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={loading} className="bg-black text-white py-2.5 font-medium disabled:opacity-50">
          {t('login')}
        </button>
      </form>
      <p className="text-sm mt-4">
        {pick("Don't have an account?", 'অ্যাকাউন্ট নেই?')}{' '}
        <Link href="/register" className="underline">{t('register')}</Link>
      </p>
    </div>
  );
}
