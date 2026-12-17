'use client';

import { useState, useMemo, useRef } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/body/redux/hooks';
import { selectUser, updateProfilePicture } from '@/body/redux/slices/auth/AuthSlice';
import { uploadFile, selectIsUploadingFile } from '@/body/redux/slices/cloudinary/CloudinarySlice';
import { changePasswordApi } from '@/body/redux/api/authApi';
import { sanitizePhoneInput, formatPhone, getPhoneError } from '@/body/auth/utils/validation';
import UserAvatar from '@/body/panel/components/UserAvatar';
import PhoneVerificationModal from '@/body/components/PhoneVerificationModal';

/**
 * Profil Bölümü Bileşeni
 * 
 * Kullanıcı profil bilgilerini görüntüleme ve düzenleme.
 * - Kişisel bilgiler (ad, soyad, telefon)
 * - Profil fotoğrafı
 * - Şifre değiştirme
 */

interface ProfileFormData {
  name: string;
  surname: string;
  phone: string;
  email: string;
}

// UTF-8 -> Latin1 bozulmalarını düzeltmek için yardımcı
const fixEncoding = (value?: string | null) => {
  if (!value) return '';
  try {
    return decodeURIComponent(escape(value));
  } catch {
    return value;
  }
};

export default function ProfileSection() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const isUploading = useAppSelector(selectIsUploadingFile);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Kullanıcı bilgilerini normalize et
  const displayName = useMemo(() => fixEncoding(user?.name), [user?.name]);
  const displaySurname = useMemo(() => fixEncoding(user?.surname), [user?.surname]);
  const displayEmail = useMemo(() => fixEncoding(user?.email), [user?.email]);
  const displayPhone = useMemo(() => fixEncoding(user?.phone), [user?.phone]);
  const displayInitial = useMemo(
    () => (displayName || displayEmail || '?').charAt(0).toUpperCase() || '?',
    [displayName, displayEmail]
  );

  // Form state
  const [formData, setFormData] = useState<ProfileFormData>({
    name: displayName,
    surname: displaySurname,
    phone: displayPhone,
    email: displayEmail,
  });

  // Edit mode
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Loading state
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Success/Error message
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Phone verification modal
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState<boolean>(false);
  const [phoneToVerify, setPhoneToVerify] = useState<string>('');
  const [isPhoneVerified, setIsPhoneVerified] = useState<boolean>(false);

  /**
   * Form değişikliği handler
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // Telefon alanı için sadece rakam kabul et
    if (name === 'phone') {
      const sanitizedValue = sanitizePhoneInput(value);
      setFormData((prev) => ({
        ...prev,
        [name]: sanitizedValue,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  /**
   * Form submit handler
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Telefon numarası değişmiş mi kontrol et
    const phoneChanged = formData.phone !== displayPhone;

    if (phoneChanged) {
      // Telefon değişmişse önce doğrulama yap
      const phoneError = getPhoneError(formData.phone);
      if (phoneError) {
        setMessage({ type: 'error', text: phoneError });
        return;
      }

      // Doğrulama modalını aç
      setPhoneToVerify(formData.phone);
      setIsPhoneModalOpen(true);
      return;
    }

    // Telefon değişmemişse direkt kaydet
    await saveProfile();
  };

  /**
   * Profil kaydetme fonksiyonu
   */
  const saveProfile = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      // Telefon numarası zaten backend'de doğrulama sırasında kaydedildi
      // Diğer profil bilgileri için API çağrısı yapılabilir (ad, soyad vb.)
      console.log('Profile güncelleme:', formData);

      // Başarı mesajı göster
      setMessage({ type: 'success', text: 'Telefon numaranız başarıyla güncellendi!' });
      setIsEditing(false);
      setIsPhoneVerified(false); // Reset verification state
    } catch (error) {
      console.error('Profile güncelleme hatası:', error);
      setMessage({ type: 'error', text: 'Profil güncellenirken bir hata oluştu.' });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Telefon doğrulama başarılı olduğunda
   */
  const handlePhoneVerificationSuccess = async () => {
    setIsPhoneVerified(true);
    setIsPhoneModalOpen(false);

    // Doğrulama başarılı, profili kaydet
    await saveProfile();
  };

  /**
   * Düzenlemeyi iptal et
   */
  const handleCancel = () => {
    setFormData({
      name: displayName,
      surname: displaySurname,
      phone: displayPhone,
      email: displayEmail,
    });
    setIsEditing(false);
    setMessage(null);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Profil fotoğrafı en fazla 5MB olabilir.');
      return;
    }

    try {
      const uploadRes: any = await dispatch(uploadFile({ file, folder: 'profiles' })).unwrap();
      if (!uploadRes.success || !uploadRes.url) {
        alert(uploadRes.message || 'Profil fotoğrafı yüklenemedi');
        return;
      }

      const url = uploadRes.url as string;
      const result = await dispatch(updateProfilePicture(url)).unwrap();
      if (!result.success) {
        alert(result.message || 'Profil fotoğrafı güncellenemedi');
        return;
      }

      setMessage({ type: 'success', text: 'Profil fotoğrafınız güncellendi.' });
    } catch (err) {
      console.error('Profil fotoğrafı güncelleme hatası:', err);
      alert('Profil fotoğrafı güncellenirken bir hata oluştu.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <>
      {/* Phone Verification Modal */}
      <PhoneVerificationModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        onSuccess={handlePhoneVerificationSuccess}
        initialPhone={phoneToVerify}
      />

      <div className="space-y-6">
        {/* Feedback */}
        {message && (
          <div
            className={`mx-6 mt-6 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium border ${message.type === 'success'
              ? 'bg-[#E3F1EB] text-[#124B38] border-[#B7DBCD]'
              : 'bg-[#FCECE7] text-[#8E3219] border-[#E5B8AA]'
              }`}
          >
            <p className="flex-1">{message.text}</p>
            <button
              type="button"
              onClick={() => setMessage(null)}
              className="text-xs font-semibold opacity-70 hover:opacity-100 cursor-pointer"
            >
              Kapat
            </button>
          </div>
        )}

        {/* Profile Photo & Personal Info */}
        <div className="border-b border-[#E6E0D4]">
          <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-[#E6E0D4]">
            {/* Avatar Column */}
            <div className="p-6 md:w-1/3 flex flex-col items-center justify-center bg-[#F5F3EE]/60">
              <button
                type="button"
                onClick={handleAvatarClick}
                className="relative group mb-4"
              >
                <UserAvatar
                  name={displayName || 'Kullanıcı'}
                  surname={displaySurname || ''}
                  profilePictureUrl={user?.profilePictureUrl}
                  size="xl"
                  className="shadow-xl ring-4 ring-white"
                />
                <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] text-white font-black uppercase tracking-widest transition-all duration-300 backdrop-blur-[2px]">
                  DEĞİŞTİR
                </div>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={handleAvatarClick}
                disabled={isUploading}
                className="px-4 py-2 bg-[#1B6B50] text-[#F5F3EE] rounded-xl hover:bg-[#14533E] transition-colors text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {isUploading ? 'Yükleniyor...' : 'Yeni Fotoğraf'}
              </button>
              <p className="font-mono-tabular text-[11px] text-[#5C6762] mt-2.5 text-center max-w-[160px]">
                JPG, PNG veya GIF · Max 5MB
              </p>
            </div>

            {/* Form Side */}
            <div className="p-6 flex-1">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-base font-bold text-[#171F1C]">Kişisel Bilgiler</h3>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="px-3.5 py-1.5 bg-[#E3F1EB] text-[#124B38] hover:bg-[#CCE5D9] rounded-lg transition-colors text-xs font-semibold cursor-pointer"
                  >
                    Düzenle
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#48544F] mb-1.5">Ad</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium outline-none transition-colors ${isEditing ? 'bg-[#FCFBF8] border border-[#1B6B50] text-[#171F1C]' : 'bg-[#F5F3EE] border border-[#DDD7CA] text-[#48544F]'
                        }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#48544F] mb-1.5">Soyad</label>
                    <input
                      type="text"
                      name="surname"
                      value={formData.surname}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium outline-none transition-colors ${isEditing ? 'bg-[#FCFBF8] border border-[#1B6B50] text-[#171F1C]' : 'bg-[#F5F3EE] border border-[#DDD7CA] text-[#48544F]'
                        }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#48544F] mb-1.5">E-posta</label>
                    <input
                      type="email"
                      value={formData.email}
                      disabled
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-[#ECE8DF] border border-[#DDD7CA] text-[#5C6762] cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#48544F] mb-1.5">Telefon</label>
                    <input
                      type="tel"
                      name="phone"
                      value={isEditing ? formData.phone : formatPhone(formData.phone)}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="05xx-xxx-xx-xx"
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium font-mono-tabular outline-none transition-colors ${isEditing ? 'bg-[#FCFBF8] border border-[#1B6B50] text-[#171F1C]' : 'bg-[#F5F3EE] border border-[#DDD7CA] text-[#48544F]'
                        }`}
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-3 pt-4 border-t border-[#E6E0D4]">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 py-2.5 bg-[#1B6B50] text-[#F5F3EE] rounded-xl text-xs font-semibold hover:bg-[#14533E] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isLoading ? 'Kaydediliyor...' : 'Kaydet'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="flex-1 py-2.5 bg-[#ECE8DF] text-[#171F1C] rounded-xl text-xs font-semibold hover:bg-[#DDD7CA] transition-colors cursor-pointer"
                    >
                      İptal
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6 pb-6">
          {/* Şifre Değiştirme */}
          <div className="bg-[#F5F3EE]/70 rounded-xl border border-[#DDD7CA] p-5 overflow-hidden">
            <ChangePasswordSection />
          </div>

          {/* Hesap Bilgileri */}
          <div className="bg-[#F5F3EE]/70 rounded-xl border border-[#DDD7CA] p-5">
            <h3 className="font-display text-sm font-bold text-[#171F1C] mb-4">Hesap Durumu</h3>
            <div className="space-y-3">
              {[
                { label: 'Üyelik Tarihi', value: '-' },
                { label: 'Son Giriş', value: 'Şimdi' },
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 border-b border-[#DDD7CA]">
                  <span className="text-xs font-medium text-[#5C6762]">{item.label}</span>
                  <span className="font-mono-tabular text-xs font-semibold text-[#171F1C]">{item.value}</span>
                </div>
              ))}
              <div className="flex justify-between items-center py-2">
                <span className="text-xs font-medium text-[#5C6762]">Durum</span>
                <span className={`font-mono-tabular px-2.5 py-1 text-[11px] font-semibold rounded-md ${user?.isActive ? 'bg-[#E3F1EB] text-[#124B38]' : 'bg-[#FCECE7] text-[#C24D2C]'}`}>
                  {user?.isActive ? 'AKTİF' : 'PASİF'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Şifre Değiştirme Bölümü Bileşeni
 * 
 * Kullanıcının mevcut şifresi ile yeni şifre belirlemesi için form.
 */
function ChangePasswordSection() {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  /**
   * Form değişikliği handler
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Yazarken mesajı temizle
    if (message) {
      setMessage(null);
    }
  };

  /**
   * Form submit handler
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    // Validasyon
    if (!formData.currentPassword.trim()) {
      setMessage({ type: 'error', text: 'Lütfen mevcut şifrenizi giriniz' });
      setIsLoading(false);
      return;
    }

    if (!formData.newPassword.trim()) {
      setMessage({ type: 'error', text: 'Lütfen yeni şifrenizi giriniz' });
      setIsLoading(false);
      return;
    }

    if (formData.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Yeni şifre en az 8 karakter olmalıdır' });
      setIsLoading(false);
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Yeni şifreler eşleşmiyor' });
      setIsLoading(false);
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setMessage({ type: 'error', text: 'Yeni şifre mevcut şifrenizden farklı olmalıdır' });
      setIsLoading(false);
      return;
    }

    try {
      const result = await changePasswordApi(
        formData.currentPassword,
        formData.newPassword,
        formData.confirmPassword
      );

      if (result.success) {
        setMessage({
          type: 'success',
          text: result.message || 'Şifreniz başarıyla değiştirildi'
        });
        // Formu temizle
        setFormData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setIsEditing(false);
      } else {
        setMessage({
          type: 'error',
          text: result.message || 'Şifre değiştirme işlemi başarısız oldu'
        });
      }
    } catch (error) {
      console.error('Şifre değiştirme hatası:', error);
      setMessage({
        type: 'error',
        text: 'Şifre değiştirme işlemi sırasında bir hata oluştu'
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Düzenlemeyi iptal et
   */
  const handleCancel = () => {
    setFormData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setIsEditing(false);
    setMessage(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-sm font-bold text-[#171F1C]">Şifre İşlemleri</h3>
        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="px-3 py-1.5 bg-[#E3F1EB] text-[#124B38] hover:bg-[#CCE5D9] rounded-lg transition-colors text-xs font-semibold cursor-pointer"
          >
            Şifre Değiştir
          </button>
        )}
      </div>

      {!isEditing ? (
        <div className="flex items-center gap-3 p-3.5 bg-[#FCFBF8] rounded-xl border border-[#DDD7CA]">
          <div className="w-8 h-8 rounded-lg bg-[#E3F1EB] text-[#124B38] flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <p className="text-xs text-[#48544F] leading-relaxed">
            Hesap güvenliğiniz için şifrenizi düzenli olarak güncelleyin.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-3">
            {[
              { id: 'currentPassword', label: 'Mevcut Şifre', show: showPasswords.current, toggle: 'current' },
              { id: 'newPassword', label: 'Yeni Şifre', show: showPasswords.new, toggle: 'new', hint: 'En az 8 karakter' },
              { id: 'confirmPassword', label: 'Yeni Şifre Tekrar', show: showPasswords.confirm, toggle: 'confirm' }
            ].map((field) => (
              <div key={field.id}>
                <label className="block text-xs font-semibold text-[#48544F] mb-1">{field.label}</label>
                <div className="relative">
                  <input
                    type={field.show ? 'text' : 'password'}
                    name={field.id}
                    value={(formData as any)[field.id]}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-[#FCFBF8] border border-[#DDD7CA] focus:border-[#1B6B50] rounded-xl text-sm outline-none transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, [field.toggle]: !(prev as any)[field.toggle] }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C6762] hover:text-[#171F1C] cursor-pointer"
                  >
                    {field.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {field.hint && <p className="text-[11px] text-[#5C6762] mt-1">{field.hint}</p>}
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isLoading} className="flex-1 py-2.5 bg-[#1B6B50] text-[#F5F3EE] rounded-xl text-xs font-semibold hover:bg-[#14533E] transition-colors disabled:opacity-50 cursor-pointer">
              {isLoading ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
            </button>
            <button onClick={handleCancel} type="button" className="flex-1 py-2.5 bg-[#ECE8DF] text-[#171F1C] rounded-xl text-xs font-semibold hover:bg-[#DDD7CA] transition-colors cursor-pointer">İptal</button>
          </div>
        </form>
      )}
    </div>
  );
}
