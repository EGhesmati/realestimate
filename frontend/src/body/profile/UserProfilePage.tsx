'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Mail,
  Phone,
  Lock,
  Shield,
  Building2,
  MapPin,
  ArrowLeft,
  UserX,
  Compass,
} from 'lucide-react';
import { getUserByIdApi } from '@/body/redux/api/authApi';
import { getListingsByUserApi } from '@/body/redux/api/listingApi';
import type { UserDto } from '@/body/redux/slices/auth/DTOs/AuthDTOs';
import type { ListingListDto } from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import UserAvatar from '@/body/panel/components/UserAvatar';
import { formatPrice } from '@/body/listing/components/formatPrice';

interface UserProfilePageProps {
  userId: string;
}

export function UserProfilePage({ userId }: UserProfilePageProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserDto | null>(null);
  const [listings, setListings] = useState<ListingListDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const userRes = await getUserByIdApi(userId);
        if (!userRes.success || !userRes.user) {
          if (!isMounted) return;
          setError(userRes.message || 'Kullanıcı bilgileri getirilemedi.');
          setIsLoading(false);
          return;
        }

        const listingsRes = await getListingsByUserApi(userId, 1, 20);
        if (!isMounted) return;
        setUser(userRes.user);
        setListings(listingsRes.listings || []);
      } catch {
        if (!isMounted) return;
        setError('Profil yüklenirken bir hata oluştu.');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  if (isLoading) {
    return (
      <div className="min-h-[55vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-[#DDD7CA] border-t-[#1B6B50] animate-spin mx-auto" />
          <p className="text-sm text-[#48544F] font-medium">Profil yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="py-10 animate-survey-settle">
        <div className="max-w-xl mx-auto bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl overflow-hidden survey-contours-light shadow-[0_10px_28px_rgba(21,37,32,0.05)]">
          <div className="p-10 sm:p-12 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FCECE7] border border-[#E5B8AA] text-[#C24D2C] flex items-center justify-center mx-auto">
              <UserX className="w-7 h-7" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#171F1C]">
              Kullanıcı profili bulunamadı
            </h1>
            <p className="text-sm text-[#48544F] leading-relaxed max-w-md mx-auto">
              {error || 'Belirtilen kimliğe ait aktif bir RealEstimate kullanıcı profili mevcut değil.'}
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => router.push('/listing')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>İlan Kataloğuna Dön</span>
              </button>
              <Link
                href="/panel"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FCFBF8] hover:bg-[#ECE8DF] text-[#171F1C] border border-[#C4BCAC] rounded-xl text-sm font-semibold transition-colors"
              >
                <span>Kendi Panelim</span>
              </Link>
            </div>
          </div>
          <div className="px-6 py-3 bg-[#ECE8DF]/80 border-t border-[#DDD7CA] flex items-center justify-between text-xs text-[#5C6762] font-mono-tabular">
            <span>KAYIT: #{userId}</span>
            <span>DURUM: BULUNAMADI</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8 animate-survey-settle">
      {/* Dark Survey Pine Profile Masthead */}
      <section className="bg-[#152520] text-[#F5F3EE] rounded-2xl border border-[#263C34] survey-contours-dark p-7 sm:p-10">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <UserAvatar
            name={user.name}
            surname={user.surname}
            profilePictureUrl={user.profilePictureUrl}
            size="xl"
            className="w-24 h-24 ring-2 ring-[#2C463D]"
          />

          <div className="flex-1 text-center md:text-left space-y-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <h1 className="font-display text-3xl font-bold text-[#F5F3EE]">
                {user.name} {user.surname}
              </h1>
              {user.isAdmin && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#1E332C] text-[#5FD0A5] border border-[#2E5948]">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Yönetici</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-2.5">
              {user.showEmail === true && user.email && (
                <a
                  href={`mailto:${user.email}`}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#1E332C] hover:bg-[#274239] rounded-xl text-sm text-[#DCE8E2] border border-[#2C463D] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#5FD0A5]" />
                  <span>{user.email}</span>
                </a>
              )}

              {user.showPhone === true && user.phone && (
                <a
                  href={`tel:${user.phone}`}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#1E332C] hover:bg-[#274239] rounded-xl text-sm text-[#DCE8E2] border border-[#2C463D] transition-colors font-mono-tabular"
                >
                  <Phone className="w-4 h-4 text-[#5FD0A5]" />
                  <span>{user.phone}</span>
                </a>
              )}

              {user.showEmail !== true && user.showPhone !== true && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#1E332C] rounded-xl text-xs text-[#A4B8AF] border border-[#2C463D]">
                  <Lock className="w-3.5 h-3.5 text-[#D8A84E]" />
                  <span>İletişim bilgileri gizlilik ayarları gereği maskelenmiştir</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#1E332C] border border-[#2C463D] rounded-xl px-6 py-4 text-center shrink-0 min-w-[140px]">
            <p className="font-mono-tabular text-3xl font-bold text-[#F5F3EE]">
              {listings.length}
            </p>
            <p className="text-xs font-medium text-[#A4B8AF] mt-1">Aktif İlan</p>
          </div>
        </div>
      </section>

      {/* Listings */}
      <section className="bg-[#FCFBF8] rounded-2xl border border-[#DDD7CA] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#E6E0D4]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#171F1C]">
              Kullanıcı Portföyü
            </h2>
            <p className="text-sm text-[#5C6762]">Bu hesaba ait yayındaki gayrimenkul ilanları</p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold px-3 py-1 rounded-lg bg-[#E3F1EB] text-[#124B38]">
            {listings.length} İLAN
          </span>
        </div>

        {listings.length === 0 ? (
          <div className="text-center py-14 bg-[#F5F3EE] rounded-xl border border-[#DDD7CA] survey-contours-light">
            <Compass className="w-8 h-8 text-[#5C6762] mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-[#171F1C]">Henüz İlan Yok</h3>
            <p className="text-sm text-[#5C6762] mt-1">
              Bu kullanıcının şu anda yayında olan bir ilanı bulunmuyor.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {listings.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => router.push(`/listing/${l.id}`)}
                className="group text-left bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl overflow-hidden hover:border-[#1B6B50] transition-all cursor-pointer"
              >
                <div className="relative aspect-[4/3] bg-[#ECE8DF] overflow-hidden">
                  {l.coverImageUrl ? (
                    <img
                      src={l.coverImageUrl}
                      alt={l.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#6B7570]">
                      <Building2 className="w-8 h-8" />
                    </div>
                  )}
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#152520]/85 text-[#F5F3EE] font-mono-tabular text-[11px] font-semibold">
                    #{l.listingNumber}
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <h3 className="font-display font-bold text-[#171F1C] line-clamp-1 group-hover:text-[#1B6B50] transition-colors">
                    {l.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#5C6762]">
                    <MapPin className="w-3.5 h-3.5 text-[#1B6B50] shrink-0" />
                    <span className="line-clamp-1">
                      {l.city} / {l.district}
                      {l.neighborhood ? ` - ${l.neighborhood}` : ''}
                    </span>
                  </div>
                  <div className="pt-2.5 border-t border-[#E6E0D4]">
                    <p className="font-mono-tabular text-base font-bold text-[#152520]">
                      {formatPrice(l.price, l.type, l.currency)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
