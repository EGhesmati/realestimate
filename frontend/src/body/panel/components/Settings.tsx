'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/body/redux/hooks';
import { logoutAsync, deactivateAccount } from '@/body/redux/slices/auth/AuthSlice';
import axiosInstance from '@/body/redux/api/axiosInstance';
import {
  Bell,
  Lock,
  ShieldAlert,
  LogOut,
  Trash2,
  Save,
  Check,
  Smartphone,
  Mail,
  Globe,
  AlertTriangle,
  X
} from 'lucide-react';

/**
 * Ayarlar Bileşeni
 * 
 * Hesap ayarları ve tercihler.
 * Premium tasarım güncellemesi.
 */

interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  newListings: boolean;
  priceDrops: boolean;
  messages: boolean;
}

interface PrivacySettings {
  showPhone: boolean;
  showEmail: boolean;
  profileVisible: boolean;
}

export default function Settings() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Bildirim ayarları
  const [notifications, setNotifications] = useState<NotificationSettings>({
    email: true,
    sms: false,
    push: true,
    newListings: true,
    priceDrops: true,
    messages: true,
  });

  // Gizlilik ayarları
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    showPhone: false,
    showEmail: true,
    profileVisible: true,
  });

  // Loading state
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [isAutoSaving, setIsAutoSaving] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Fetch settings on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axiosInstance.get('/usersettings');
        const data = response.data;

        console.log('🔍 Backend\'den gelen ayarlar:', data);

        setNotifications({
          email: data.emailNotifications,
          sms: data.smsNotifications,
          push: data.pushNotifications,
          newListings: data.newListingNotifications,
          priceDrops: data.priceDropNotifications,
          messages: data.messageNotifications,
        });

        setPrivacy({
          showPhone: data.showPhone,
          showEmail: data.showEmail,
          profileVisible: data.profileVisible,
        });

        console.log('✅ Gizlilik ayarları set edildi:', {
          showPhone: data.showPhone,
          showEmail: data.showEmail,
          profileVisible: data.profileVisible
        });
      } catch (error) {
        console.error('Ayarlar yüklenirken hata:', error);
      }
    };

    fetchSettings();
  }, []);

  /**
   * Ayarları veritabanına kaydet
   */
  const saveSettingsToDb = async (newNotifications: NotificationSettings, newPrivacy: PrivacySettings) => {
    setIsAutoSaving(true);
    try {
      const payload = {
        EmailNotifications: newNotifications.email,
        SmsNotifications: newNotifications.sms,
        PushNotifications: newNotifications.push,
        NewListingNotifications: newNotifications.newListings,
        PriceDropNotifications: newNotifications.priceDrops,
        MessageNotifications: newNotifications.messages,
        ShowPhone: newPrivacy.showPhone,
        ShowEmail: newPrivacy.showEmail,
        ProfileVisible: newPrivacy.profileVisible,
      };

      console.log('💾 Veritabanına kaydedilecek payload (Güncel):', payload);

      const response = await axiosInstance.put('/usersettings', payload);
      console.log('✅ Backend yanıtı:', response.data);

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      console.error('❌ Ayarlar kaydedilirken hata:', error);
    } finally {
      setIsAutoSaving(false);
    }
  };

  /**
   * Bildirim ayarı değiştir ve otomatik kaydet
   */
  const handleNotificationChange = (key: keyof NotificationSettings) => {
    setNotifications((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      saveSettingsToDb(updated, privacy);
      return updated;
    });
  };

  /**
   * Gizlilik ayarı değiştir ve otomatik kaydet
   */
  const handlePrivacyChange = (key: keyof PrivacySettings) => {
    setPrivacy((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      console.log(`🔄 Gizlilik ayarı değişiyor - ${key}:`, {
        önceki: prev[key],
        yeni: updated[key],
        tümAyarlar: updated
      });
      saveSettingsToDb(notifications, updated);
      return updated;
    });
  };

  /**
   * Çıkış yap
   */
  const handleLogout = async () => {
    try {
      console.log('Settings: Çıkış yapılıyor...');
      await dispatch(logoutAsync()).unwrap();
      router.push('/login');
    } catch (error) {
      console.error('Çıkış hatası:', error);
      router.push('/login');
    }
  };

  /**
   * Hesabı sil (Pasife al)
   */
  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const resultAction = await dispatch(deactivateAccount());
      if (deactivateAccount.fulfilled.match(resultAction)) {
        // Başarılı deactivasyon sonrası otomatik logout ve yönlendirme
        // AuthSlice'daki deactivateAccount.fulfilled state'i temizleyeceği için 
        // buradaki logout opsiyoneldir ama garanti olsun.
        router.push('/');
      } else {
        setDeleteError(resultAction.payload as string || 'Hesap kapatılırken bir hata oluştu.');
      }
    } catch (error) {
      console.error('Hesap silme hatası:', error);
      setDeleteError('Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 p-6 sm:p-7">

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E0D4] pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#171F1C]">Hesap Ayarları</h2>
          <div className="flex flex-wrap items-center gap-2 mt-0.5">
            <p className="text-xs text-[#5C6762]">Bildirim ve gizlilik tercihlerinizi yönetin.</p>
            <span className="font-mono-tabular text-[10px] bg-[#E3F1EB] text-[#124B38] px-2 py-0.5 rounded font-semibold">
              OTOMATİK KAYIT
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAutoSaving && (
            <div className="flex items-center gap-2 text-[#5C6762]">
              <div className="w-3.5 h-3.5 border-2 border-[#DDD7CA] border-t-[#1B6B50] rounded-full animate-spin" />
              <span className="text-xs font-medium">Kaydediliyor...</span>
            </div>
          )}
          {showSuccess && !isAutoSaving && (
            <div className="bg-[#E3F1EB] border border-[#B7DBCD] text-[#124B38] px-3 py-1.5 rounded-lg flex items-center gap-2">
              <Check className="w-3.5 h-3.5" />
              <span className="font-semibold text-xs">Değişiklikler kaydedildi</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Bildirim Ayarları */}
        <div className="bg-[#F5F3EE] border border-[#DDD7CA] rounded-xl p-5 space-y-5 h-full">
          <div className="flex items-center gap-3 pb-3 border-b border-[#DDD7CA]">
            <div className="w-9 h-9 rounded-lg bg-[#E3F1EB] flex items-center justify-center text-[#124B38]">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-[#171F1C]">Bildirim Tercihleri</h3>
              <p className="text-xs text-[#5C6762]">İletişim kanallarını yönetin</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-mono-tabular text-[11px] font-semibold text-[#5C6762]">KANALLAR</h4>
              <ToggleItem
                icon={<Mail className="w-3.5 h-3.5" />}
                label="E-posta"
                description="Önemli güncellemeler için."
                checked={notifications.email}
                onChange={() => handleNotificationChange('email')}
                isDisabled={isAutoSaving}
              />
              <ToggleItem
                icon={<Smartphone className="w-3.5 h-3.5" />}
                label="SMS"
                description="Acil durumlar ve doğrulamalar için."
                checked={notifications.sms}
                onChange={() => handleNotificationChange('sms')}
                isDisabled={isAutoSaving}
              />
              <ToggleItem
                icon={<Globe className="w-3.5 h-3.5" />}
                label="Anlık Bildirim"
                description="Tarayıcı bildirimleri."
                checked={notifications.push}
                onChange={() => handleNotificationChange('push')}
                isDisabled={isAutoSaving}
              />
            </div>

            <div className="space-y-2 pt-3 border-t border-[#DDD7CA]">
              <h4 className="font-mono-tabular text-[11px] font-semibold text-[#5C6762]">KONULAR</h4>
              <ToggleItem
                label="Yeni İlanlar"
                description="Aramalarınıza uygun ilanlar."
                checked={notifications.newListings}
                onChange={() => handleNotificationChange('newListings')}
                isDisabled={isAutoSaving}
              />
              <ToggleItem
                label="Fiyat İndirimi"
                description="Favorilerde fiyat düşünce."
                checked={notifications.priceDrops}
                onChange={() => handleNotificationChange('priceDrops')}
                isDisabled={isAutoSaving}
              />
            </div>
          </div>
        </div>

        {/* Sağ Kolon: Gizlilik ve Hesap */}
        <div className="space-y-5">

          {/* Gizlilik Ayarları */}
          <div className="bg-[#F5F3EE] border border-[#DDD7CA] rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-[#DDD7CA]">
              <div className="w-9 h-9 rounded-lg bg-[#E3F1EB] flex items-center justify-center text-[#124B38]">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#171F1C]">Gizlilik</h3>
                <p className="text-xs text-[#5C6762]">İlanlardaki iletişim görünürlüğü</p>
              </div>
            </div>

            <div className="space-y-2">
              <ToggleItem
                label="Telefon Numarası"
                description="İlanlarda telefon numaranız görünsün."
                checked={privacy.showPhone}
                onChange={() => handlePrivacyChange('showPhone')}
                isDisabled={isAutoSaving}
              />
              <ToggleItem
                label="E-posta Adresi"
                description="İlanlarda e-posta adresiniz görünsün."
                checked={privacy.showEmail}
                onChange={() => handlePrivacyChange('showEmail')}
                isDisabled={isAutoSaving}
              />
            </div>
          </div>

          {/* Hesap Bölgesi */}
          <div className="bg-[#FCFBF8] border border-[#E5B8AA] rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#FCECE7] flex items-center justify-center text-[#C24D2C]">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#171F1C]">Hesap İşlemleri</h3>
                <p className="text-xs text-[#5C6762]">Oturum ve hesap güvenliği</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex flex-col items-center justify-center gap-2 p-3.5 bg-[#F5F3EE] border border-[#DDD7CA] rounded-xl text-[#171F1C] hover:bg-[#ECE8DF] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-[#48544F]" />
                <span className="text-xs font-semibold">Çıkış Yap</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(true)}
                className="flex flex-col items-center justify-center gap-2 p-3.5 bg-[#FCECE7] border border-[#E5B8AA] rounded-xl text-[#C24D2C] hover:bg-[#F7D7CD] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span className="text-xs font-bold">Hesabı Sil</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Account Deactivation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="relative h-24 bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center">
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => !isDeleting && setIsDeleteModalOpen(false)}
                  className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-white p-3 rounded-2xl shadow-lg translate-y-8">
                <AlertTriangle className="w-8 h-8 text-rose-500" />
              </div>
            </div>

            {/* Modal Content */}
            <div className="px-8 pt-12 pb-8 text-center space-y-4">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Hesabınızı Silmek İstiyor Musunuz?</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  Hesabınızı sildiğinizde sistemde pasif duruma geçecek ve tüm ilanlarınız yayından kaldırılacaktır. Bilgileriniz sistemde güvenli bir şekilde saklanmaya devam edecektir.
                </p>
              </div>

              {deleteError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 p-3 rounded-xl text-xs font-bold animate-in shake-in duration-300">
                  {deleteError}
                </div>
              )}

              <div className="space-y-3 pt-2">
                <button
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="w-full py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-rose-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Siliniyor...
                    </>
                  ) : (
                    'Hesabı Silmeyi Onayla'
                  )}
                </button>
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  disabled={isDeleting}
                  className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-2xl font-bold text-sm transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  Vazgeç
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Toggle Item Bileşeni - Minimal Stil
 */
interface ToggleItemProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
  icon?: React.ReactNode;
  isDisabled?: boolean;
}

function ToggleItem({ label, description, checked, onChange, icon, isDisabled }: ToggleItemProps) {
  return (
    <div
      onClick={() => !isDisabled && onChange()}
      className={`group flex items-center justify-between p-3 rounded-xl border transition-colors ${
        isDisabled ? 'cursor-wait opacity-80' : 'cursor-pointer'
      } ${
        checked
          ? 'bg-[#E3F1EB]/75 border-[#B7DBCD]'
          : 'bg-[#FCFBF8] border-[#DDD7CA] hover:bg-[#ECE8DF]/50'
      }`}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              checked ? 'bg-[#1B6B50] text-[#F5F3EE]' : 'bg-[#ECE8DF] text-[#5C6762]'
            }`}
          >
            {icon}
          </div>
        )}
        <div>
          <p
            className={`text-xs font-semibold transition-colors ${
              checked ? 'text-[#124B38]' : 'text-[#171F1C]'
            }`}
          >
            {label}
          </p>
          <p className="text-[11px] text-[#5C6762] leading-tight mt-0.5">{description}</p>
        </div>
      </div>

      <div
        className={`relative w-9 h-5 rounded-full transition-colors duration-200 shrink-0 ${
          checked ? 'bg-[#1B6B50]' : 'bg-[#C4BCAC]'
        }`}
      >
        <div
          className={`absolute top-0.5 w-4 h-4 bg-[#FCFBF8] rounded-full shadow-xs transition-transform duration-200 ${
            checked ? 'translate-x-4.5' : 'translate-x-0.5'
          }`}
        />
      </div>
    </div>
  );
}
