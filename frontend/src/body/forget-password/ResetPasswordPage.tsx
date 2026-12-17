'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { resetPasswordApi } from '@/body/redux/api/authApi';
import { Lock, CheckCircle2, AlertCircle, Eye, EyeOff, ArrowLeft, Mail } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!token || !email) {
      setMessage({
        type: 'error',
        text: 'Geçersiz veya eksik şifre sıfırlama bağlantısı. Yeni bir sıfırlama bağlantısı talep edebilirsiniz.',
      });
    }
  }, [token, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token || !email) {
      setMessage({ type: 'error', text: 'Geçersiz veya eksik bağlantı.' });
      return;
    }

    if (!formData.newPassword.trim()) {
      setMessage({ type: 'error', text: 'Lütfen yeni şifrenizi giriniz.' });
      return;
    }

    if (formData.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Şifre en az 8 karakter olmalıdır.' });
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Şifreler birbiriyle eşleşmiyor.' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const result = await resetPasswordApi(
        token,
        email,
        formData.newPassword,
        formData.confirmPassword
      );

      if (result.success) {
        setMessage({
          type: 'success',
          text: result.message || 'Şifreniz başarıyla güncellendi.',
        });
        setTimeout(() => {
          router.push('/login');
        }, 3000);
      } else {
        setMessage({
          type: 'error',
          text: result.message || 'Şifre sıfırlama işlemi başarısız oldu.',
        });
      }
    } catch {
      setMessage({
        type: 'error',
        text: 'İşlem sırasında beklenmedik bir hata oluştu.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (message && message.type === 'error') setMessage(null);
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
              ŞİFRE YENİLEME
            </span>
          </div>
        </Link>

        <div className="space-y-4 my-auto py-8 max-w-md">
          <div className="w-12 h-12 rounded-xl bg-[#1E332C] border border-[#2C463D] flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#5FD0A5]" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#F5F3EE] leading-tight">
            Hesabınız için yeni bir şifre belirleyin.
          </h1>
          <p className="text-sm text-[#A4B8AF] leading-relaxed">
            Güvenliğiniz için en az 8 karakter uzunluğunda, büyük harf ve rakam içeren
            benzersiz bir şifre seçmenizi öneririz.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-[#88A095] pt-4 border-t border-[#263C34] font-mono-tabular">
          <span>© {new Date().getFullYear()} RealEstimate</span>
          <span>ŞİFRE GÜVENLİĞİ</span>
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
                Yeni Şifre Belirle
              </h2>
              <p className="text-sm text-[#5C6762]">
                Hesabınız için güçlü ve güvenli yeni bir şifre oluşturun.
              </p>
            </div>

            {message && (
              <div
                className={`p-4 rounded-xl flex items-start gap-2.5 text-sm border ${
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
                <div className="flex-1 space-y-1">
                  <p className="font-medium">{message.text}</p>
                  {message.type === 'success' && (
                    <p className="text-xs opacity-80">Giriş sayfasına yönlendiriliyorsunuz...</p>
                  )}
                </div>
              </div>
            )}

            {(!token || !email) && (
              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  href="/forget-password"
                  className="flex-1 text-center py-2.5 px-4 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors"
                >
                  Yeni Bağlantı İste
                </Link>
                <Link
                  href="/login"
                  className="py-2.5 px-4 bg-[#FCFBF8] hover:bg-[#ECE8DF] text-[#171F1C] border border-[#C4BCAC] rounded-xl text-sm font-semibold transition-colors"
                >
                  Giriş Yap
                </Link>
              </div>
            )}

            {token && email && (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label className="block text-xs font-semibold text-[#5C6762] mb-1.5">
                    Hesap E-posta Adresi
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#6B7570] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      readOnly
                      disabled
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#ECE8DF] border border-[#DDD7CA] rounded-xl text-sm text-[#48544F] cursor-not-allowed font-mono-tabular"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="newPassword"
                    className="block text-xs font-semibold text-[#48544F] mb-1.5"
                  >
                    Yeni Şifre
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#6B7570] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="newPassword"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      required
                      minLength={8}
                      placeholder="En az 8 karakter"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#F5F3EE] border border-[#DDD7CA] rounded-xl text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C6762] hover:text-[#171F1C] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-semibold text-[#48544F] mb-1.5"
                  >
                    Şifre Tekrarı
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#6B7570] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      minLength={8}
                      placeholder="Şifrenizi doğrulayın"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#F5F3EE] border border-[#DDD7CA] rounded-xl text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C6762] hover:text-[#171F1C] cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer mt-1"
                >
                  {isLoading ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="max-w-md w-full mx-auto text-center text-xs text-[#5C6762] font-mono-tabular">
          © {new Date().getFullYear()} RealEstimate
        </div>
      </div>
    </div>
  );
}
