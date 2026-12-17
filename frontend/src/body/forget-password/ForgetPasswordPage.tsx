'use client';

import { useState } from 'react';
import Link from 'next/link';
import { forgetPasswordApi } from '@/body/redux/api/authApi';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';

export default function ForgetPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Lütfen e-posta adresinizi giriniz.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setMessage({ type: 'error', text: 'Lütfen geçerli bir e-posta adresi giriniz.' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const result = await forgetPasswordApi(email);
      if (result.success) {
        setMessage({
          type: 'success',
          text:
            result.message ||
            'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.',
        });
        setEmail('');
      } else {
        setMessage({
          type: 'error',
          text: result.message || 'Bir hata oluştu. Lütfen tekrar deneyiniz.',
        });
      }
    } catch {
      setMessage({
        type: 'error',
        text: 'Sunucu ile iletişim kurulamadı. Lütfen bağlantınızı kontrol ediniz.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#171F1C] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Survey Shell */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#152520] text-[#F5F3EE] survey-contours-dark flex-col justify-between p-10 xl:p-12 border-r border-[#263C34]">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#1B6B50] border border-[#2C8A69]/60 flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              className="text-[#F5F3EE]"
              aria-hidden="true"
            >
              <path d="M3 20V8l9-5 9 5v12" />
              <path d="M9 20v-7h6v7" />
              <path d="M3 20h18" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-bold text-[#F5F3EE]">RealEstimate</span>
            <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#8FB0A2] mt-0.5">
              HESAP KURTARMA
            </span>
          </div>
        </Link>

        <div className="space-y-4 my-auto py-8 max-w-md">
          <div className="w-12 h-12 rounded-xl bg-[#1E332C] border border-[#2C463D] flex items-center justify-center">
            <KeyRound className="w-6 h-6 text-[#5FD0A5]" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#F5F3EE] leading-tight">
            Hesap erişiminizi güvenle yenileyin.
          </h1>
          <p className="text-sm text-[#A4B8AF] leading-relaxed">
            Kayıtlı e-posta adresinizi girdiğinizde, tek kullanımlık şifre sıfırlama
            bağlantısı posta kutunuza iletilir.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-[#88A095] pt-4 border-t border-[#263C34] font-mono-tabular">
          <span>© {new Date().getFullYear()} RealEstimate</span>
          <span>GÜVENLİ SIFIRLAMA</span>
        </div>
      </aside>

      {/* Right Surface */}
      <div className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
        <div className="max-w-md w-full mx-auto flex items-center justify-between">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#48544F] hover:text-[#171F1C] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Giriş Sayfasına Dön</span>
          </Link>
          <span className="lg:hidden font-display font-bold text-[#152520]">RealEstimate</span>
        </div>

        <div className="w-full max-w-md mx-auto my-8">
          <div className="bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl p-6 sm:p-8 shadow-[0_12px_32px_rgba(21,37,32,0.06)] space-y-6 animate-survey-settle">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-bold text-[#171F1C]">
                Şifrenizi mi Unuttunuz?
              </h2>
              <p className="text-sm text-[#5C6762] leading-relaxed">
                Hesabınıza bağlı e-posta adresini yazın; şifre yenileme bağlantısını hemen gönderelim.
              </p>
            </div>

            {message && (
              <div
                className={`p-3.5 rounded-xl flex items-start gap-2.5 text-sm border ${
                  message.type === 'success'
                    ? 'bg-[#E3F1EB] text-[#124B38] border-[#B7DBCD]'
                    : 'bg-[#FCECE7] text-[#8E3219] border-[#E5B8AA]'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#1B6B50]" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C24D2C]" />
                )}
                <span className="font-medium">{message.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#48544F] mb-1.5"
                >
                  E-posta Adresi
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B7570] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (message) setMessage(null);
                    }}
                    required
                    disabled={isLoading}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#F5F3EE] border border-[#DDD7CA] rounded-xl text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors"
                    placeholder="adiniz@ornek.com"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? 'Gönderiliyor...' : 'Sıfırlama Bağlantısı Gönder'}
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto text-center text-xs text-[#5C6762] font-mono-tabular">
          © {new Date().getFullYear()} RealEstimate
        </div>
      </div>
    </div>
  );
}
