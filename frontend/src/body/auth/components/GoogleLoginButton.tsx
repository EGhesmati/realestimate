'use client';

import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useAppDispatch, useAppSelector } from '@/body/redux/hooks';
import { googleLogin, selectIsLoading } from '@/body/redux/slices/auth/AuthSlice';
import { useGoogleAuthConfigured } from '../providers/GoogleAuthProvider';

interface GoogleLoginButtonProps {
  text?: 'signin_with' | 'signup_with' | 'continue_with';
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export default function GoogleLoginButton({
  text = 'signin_with',
  onSuccess,
  onError,
}: GoogleLoginButtonProps) {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector(selectIsLoading);
  const isGoogleAuthConfigured = useGoogleAuthConfigured();

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) {
      onError?.('Google kimlik bilgisi alınamadı');
      return;
    }

    try {
      const result = await dispatch(
        googleLogin({
          idToken: credentialResponse.credential,
        })
      );

      if (googleLogin.fulfilled.match(result)) {
        onSuccess?.();
      } else {
        onError?.((result.payload as string) || 'Google ile giriş başarısız oldu');
      }
    } catch {
      onError?.('Google ile giriş sırasında bir hata oluştu');
    }
  };

  const handleGoogleError = () => {
    onError?.('Google ile giriş başarısız oldu');
  };

  if (!isGoogleAuthConfigured) {
    return (
      <button
        type="button"
        disabled
        title="Google OAuth için NEXT_PUBLIC_GOOGLE_CLIENT_ID ayarlanmalıdır"
        className="w-full py-2.5 px-4 rounded-xl bg-[#ECE8DF] border border-[#DDD7CA] text-[#5C6762] text-xs font-semibold cursor-not-allowed"
      >
        Google ile Giriş (Yapılandırılmadı)
      </button>
    );
  }

  return (
    <div
      className={`w-full flex justify-center ${
        isLoading ? 'pointer-events-none opacity-50' : ''
      }`}
    >
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
        text={text}
        theme="outline"
        size="large"
        width="100%"
        useOneTap={false}
        auto_select={false}
        locale="tr"
      />
    </div>
  );
}
