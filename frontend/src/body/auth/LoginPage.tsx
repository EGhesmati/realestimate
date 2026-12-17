'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, AlertCircle, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/body/redux/hooks';
import {
  login,
  clearError,
  selectIsLoading,
  selectError,
  selectIsAuthenticated,
  selectUser,
} from '@/body/redux/slices/auth/AuthSlice';
import { LoginRequestDto } from '@/body/redux/slices/auth/DTOs/AuthDTOs';
import GoogleLoginButton from './components/GoogleLoginButton';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const isLoading = useAppSelector(selectIsLoading);
  const error = useAppSelector(selectError);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);

  const [formData, setFormData] = useState<LoginRequestDto>({
    emailOrUsername: '',
    password: '',
  });
  const [errors, setErrors] = useState<{ emailOrUsername?: string; password?: string }>({});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      const target = user.isAdmin ? '/admin' : '/panel';
      router.push(target);
    }
  }, [isAuthenticated, router, user]);

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const validateField = (name: string, value: string) => {
    let message = '';
    if (name === 'emailOrUsername') {
      if (!value.trim()) message = 'E-posta veya kullanıcı adı gereklidir.';
      else if (value.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = 'Geçerli bir e-posta adresi giriniz.';
      }
    } else if (name === 'password') {
      if (!value) message = 'Şifre gereklidir.';
      else if (value.length < 6) message = 'Şifre en az 6 karakter olmalıdır.';
    }
    setErrors((prev) => ({ ...prev, [name]: message }));
    return message === '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEmailValid = validateField('emailOrUsername', formData.emailOrUsername);
    const isPasswordValid = validateField('password', formData.password);
    if (!isEmailValid || !isPasswordValid) return;

    await dispatch(login(formData));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  return (
    <div className="space-y-6 animate-survey-settle">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold text-[#171F1C] tracking-tight">
          Hesabınıza Giriş Yapın
        </h2>
        <p className="text-sm text-[#5C6762]">
          İlanlarınızı, favorilerinizi ve mesajlarınızı yönetmek için devam edin.
        </p>
      </div>

      {error && (
        <div className="bg-[#FCECE7] border border-[#E5B8AA] text-[#8E3219] px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-sm">
          <AlertCircle className="w-4 h-4 text-[#C24D2C] shrink-0" />
          <span className="font-medium flex-1">{error}</span>
          <button
            type="button"
            onClick={() => dispatch(clearError())}
            className="text-[#8E3219] hover:text-[#171F1C] cursor-pointer"
            aria-label="Hatayı kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="emailOrUsername"
            className="block text-xs font-semibold text-[#48544F] mb-1.5"
          >
            E-posta veya Kullanıcı Adı
          </label>
          <input
            type="text"
            id="emailOrUsername"
            name="emailOrUsername"
            value={formData.emailOrUsername}
            onChange={handleChange}
            disabled={isLoading}
            placeholder="adiniz@ornek.com"
            className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] border text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:outline-none transition-colors ${
              errors.emailOrUsername
                ? 'border-[#C24D2C]'
                : 'border-[#DDD7CA] focus:border-[#1B6B50]'
            }`}
          />
          {errors.emailOrUsername && (
            <p className="text-[#C24D2C] text-xs mt-1">{errors.emailOrUsername}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-[#48544F]"
            >
              Şifre
            </label>
            <Link
              href="/forget-password"
              className="text-xs font-semibold text-[#1B6B50] hover:text-[#14533E] transition-colors"
            >
              Şifremi unuttum
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="••••••••"
              className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#F5F3EE] border text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:outline-none transition-colors ${
                errors.password
                  ? 'border-[#C24D2C]'
                  : 'border-[#DDD7CA] focus:border-[#1B6B50]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoading}
              aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C6762] hover:text-[#171F1C] transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-[#C24D2C] text-xs mt-1">{errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-1"
        >
          {isLoading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-[#F5F3EE]/30 border-t-[#F5F3EE] rounded-full animate-spin" />
              <span>Giriş Yapılıyor...</span>
            </span>
          ) : (
            'Giriş Yap'
          )}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#E6E0D4]" />
        <span className="mx-3 font-mono-tabular text-[11px] font-medium text-[#5C6762]">
          VEYA
        </span>
        <div className="flex-grow border-t border-[#E6E0D4]" />
      </div>

      <GoogleLoginButton
        text="signin_with"
        onSuccess={() => {}}
        onError={() => {}}
      />

      <p className="text-center text-sm text-[#5C6762] pt-1">
        Hesabınız yok mu?{' '}
        <Link
          href="/register"
          className="font-semibold text-[#1B6B50] hover:text-[#14533E] underline"
        >
          Kayıt Olun
        </Link>
      </p>
    </div>
  );
}
