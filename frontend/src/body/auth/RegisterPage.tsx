'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/body/redux/hooks';
import {
  register,
  clearError,
  selectIsLoading,
  selectError,
  selectIsAuthenticated,
} from '@/body/redux/slices/auth/AuthSlice';
import { RegisterRequestDto } from '@/body/redux/slices/auth/DTOs/AuthDTOs';
import { sanitizePhoneInput, getPhoneError } from './utils/validation';
import GoogleLoginButton from './components/GoogleLoginButton';

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const isLoading = useAppSelector(selectIsLoading);
  const error = useAppSelector(selectError);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [formData, setFormData] = useState<RegisterRequestDto>({
    name: '',
    surname: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/panel');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const validateField = (name: string, value: string) => {
    let message = '';
    switch (name) {
      case 'name':
        if (value.length < 2) message = 'Ad en az 2 karakter olmalıdır.';
        break;
      case 'surname':
        if (value.length < 2) message = 'Soyad en az 2 karakter olmalıdır.';
        break;
      case 'email':
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          message = 'Geçerli bir e-posta adresi giriniz.';
        break;
      case 'password':
        if (value.length < 8) message = 'Şifre en az 8 karakter olmalıdır.';
        else if (!/[A-Z]/.test(value)) message = 'En az bir büyük harf içermelidir.';
        else if (!/[0-9]/.test(value)) message = 'En az bir rakam içermelidir.';
        break;
      case 'confirmPassword':
        if (value !== formData.password) message = 'Şifreler eşleşmiyor.';
        break;
      case 'phone': {
        const phoneError = getPhoneError(value);
        if (phoneError) message = phoneError;
        break;
      }
    }
    setErrors((prev) => ({ ...prev, [name]: message }));
    return message === '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const fieldsToValidate = ['name', 'surname', 'email', 'password', 'confirmPassword'];
    let isValid = true;
    fieldsToValidate.forEach((field) => {
      if (!validateField(field, (formData as any)[field])) isValid = false;
    });

    if (!acceptTerms) {
      setErrors((prev) => ({
        ...prev,
        terms: 'Kullanım koşullarını kabul etmelisiniz.',
      }));
      isValid = false;
    }

    if (!isValid) return;

    await dispatch(register(formData));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const sanitizedValue = name === 'phone' ? sanitizePhoneInput(value) : value;

    setFormData((prev) => ({
      ...prev,
      [name]: sanitizedValue,
    }));

    validateField(name, sanitizedValue);
  };

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  const inputClass = (hasError?: string) =>
    `w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] border text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:outline-none transition-colors ${
      hasError ? 'border-[#C24D2C]' : 'border-[#DDD7CA] focus:border-[#1B6B50]'
    }`;

  return (
    <div className="space-y-5 animate-survey-settle">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold text-[#171F1C] tracking-tight">
          Yeni Hesap Oluşturun
        </h2>
        <p className="text-sm text-[#5C6762]">
          İlan vermek ve portföyleri takip etmek için bilgilerinizi girin.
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

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#48544F] mb-1">
              Ad
            </label>
            <input
              id="reg-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ahmet"
              className={inputClass(errors.name)}
            />
            {errors.name && <p className="text-[#C24D2C] text-[11px] mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="reg-surname" className="block text-xs font-semibold text-[#48544F] mb-1">
              Soyad
            </label>
            <input
              id="reg-surname"
              type="text"
              name="surname"
              value={formData.surname}
              onChange={handleChange}
              placeholder="Yılmaz"
              className={inputClass(errors.surname)}
            />
            {errors.surname && (
              <p className="text-[#C24D2C] text-[11px] mt-1">{errors.surname}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#48544F] mb-1">
              E-posta
            </label>
            <input
              id="reg-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="adiniz@ornek.com"
              className={inputClass(errors.email)}
            />
            {errors.email && <p className="text-[#C24D2C] text-[11px] mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#48544F] mb-1">
              Telefon
            </label>
            <input
              id="reg-phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="05XX XXX XX XX"
              className={`${inputClass(errors.phone)} font-mono-tabular`}
            />
            {errors.phone && <p className="text-[#C24D2C] text-[11px] mt-1">{errors.phone}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#48544F] mb-1">
              Şifre
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="En az 8 karakter"
                className={`${inputClass(errors.password)} pr-9`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C6762] hover:text-[#171F1C] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="block text-xs font-semibold text-[#48544F] mb-1"
            >
              Şifre Tekrarı
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              className={inputClass(errors.confirmPassword)}
            />
          </div>
        </div>

        {(errors.password || errors.confirmPassword) && (
          <p className="text-[#C24D2C] text-[11px]">
            {errors.password || errors.confirmPassword}
          </p>
        )}

        <div className="pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => {
                setAcceptTerms(e.target.checked);
                setErrors((prev) => ({ ...prev, terms: '' }));
              }}
              className="w-4 h-4 mt-0.5 rounded border-[#C4BCAC] accent-[#1B6B50]"
            />
            <span className="text-xs text-[#48544F] leading-snug">
              <Link href="/about" className="font-semibold text-[#1B6B50] hover:underline">
                Platform İlkelerini
              </Link>{' '}
              ve gizlilik esaslarını okudum, kabul ediyorum.
            </span>
          </label>
          {errors.terms && <p className="text-[#C24D2C] text-[11px] mt-1">{errors.terms}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? 'Hesap Oluşturuluyor...' : 'Kayıt Ol'}
        </button>
      </form>

      <div className="relative flex items-center py-0.5">
        <div className="flex-grow border-t border-[#E6E0D4]" />
        <span className="mx-3 font-mono-tabular text-[11px] font-medium text-[#5C6762]">
          VEYA
        </span>
        <div className="flex-grow border-t border-[#E6E0D4]" />
      </div>

      <GoogleLoginButton text="signup_with" />

      <p className="text-center text-sm text-[#5C6762]">
        Zaten hesabınız var mı?{' '}
        <Link
          href="/login"
          className="font-semibold text-[#1B6B50] hover:text-[#14533E] underline"
        >
          Giriş Yapın
        </Link>
      </p>
    </div>
  );
}
