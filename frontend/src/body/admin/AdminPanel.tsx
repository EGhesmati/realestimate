'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutGrid,
  Building2,
  LogOut,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  Home,
  Droplets,
  Wind,
  ShieldCheck,
  CreditCard,
  Maximize2,
  Hash,
  ChevronLeft,
  ChevronRight,
  ArrowRightLeft,
  RefreshCw,
  Plus,
  Trash2,
  MapPin,
  User as UserIcon,
  Eye,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/body/components/ui/accordion';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/body/components/ui/pagination';
import { useAppDispatch, useAppSelector } from '@/body/redux/hooks';
import { selectIsAuthenticated, selectIsLoading, selectUser, logoutAsync } from '@/body/redux/slices/auth/AuthSlice';
import {
  approveListing,
  fetchAdminListings,
  rejectListing,
  reopenListing,
  selectAdminError,
  selectAdminFilters,
  selectAdminListings,
  selectAdminLoading,
  selectAdminPagination,
  selectAdminUpdating,
  setFilters,
  updateListingStatus,
} from '@/body/redux/slices/admin/AdminListingSlice';
import {
  ListingListDto,
  ListingStatus,
  ListingCategory,
  ListingType,
  PropertyType,
  HeatingType,
  BuildingStatus,
  UsageStatus,
  DeedStatus,
  FacingDirection,
  Currency
} from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import {
  AdminListingFilter,
  AdminModerationRuleDto,
  getAdminListingByNumberApi,
  getAdminModerationRuleApi,
  saveAdminModerationRuleApi,
  findUserByEmailApi,
  toggleAdminUserStatusApi,
} from '@/body/redux/api/adminApi';
import { ListingResponseDto } from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import { UserDto } from '@/body/redux/slices/auth/DTOs/AuthDTOs';

type AdminModerationRules = AdminListingFilter & {
  blockedKeywords?: string[];
  isAutomataEnabled?: boolean;
};

const statusLabels: Record<ListingStatus, string> = {
  [ListingStatus.Pending]: 'Onay Bekliyor',
  [ListingStatus.Active]: 'Aktif',
  [ListingStatus.Inactive]: 'Pasif',
  [ListingStatus.Sold]: 'Satıldı',
  [ListingStatus.Rented]: 'Kiralandı',
  [ListingStatus.Rejected]: 'Reddedildi',
  [ListingStatus.Expired]: 'Süresi Doldu',
};

const statusBadges: Record<ListingStatus, string> = {
  [ListingStatus.Pending]: 'bg-amber-100/80 text-amber-800 ring-amber-200/50 backdrop-blur-sm',
  [ListingStatus.Active]: 'bg-emerald-100/80 text-emerald-800 ring-emerald-200/50 backdrop-blur-sm',
  [ListingStatus.Inactive]: 'bg-slate-100/80 text-slate-700 ring-slate-200/50 backdrop-blur-sm',
  [ListingStatus.Sold]: 'bg-blue-100/80 text-blue-800 ring-blue-200/50 backdrop-blur-sm',
  [ListingStatus.Rented]: 'bg-indigo-100/80 text-indigo-800 ring-indigo-200/50 backdrop-blur-sm',
  [ListingStatus.Rejected]: 'bg-rose-100/80 text-rose-800 ring-rose-200/50 backdrop-blur-sm',
  [ListingStatus.Expired]: 'bg-orange-100/80 text-orange-800 ring-orange-200/50 backdrop-blur-sm',
};

const categoryLabels: Record<ListingCategory, string> = {
  [ListingCategory.Residential]: 'Konut',
  [ListingCategory.Commercial]: 'İşyeri',
  [ListingCategory.Land]: 'Arsa',
  [ListingCategory.Building]: 'Bina',
  [ListingCategory.TouristicFacility]: 'Turistik Tesis',
  [ListingCategory.TimeShare]: 'Time Share',
};

const typeLabels: Record<ListingType, string> = {
  [ListingType.ForSale]: 'Satılık',
  [ListingType.ForRent]: 'Kiralık',
  [ListingType.DailyRent]: 'Günlük Kiralık',
  [ListingType.Swap]: 'Takas',
};

const propertyTypeLabels: Record<PropertyType, string> = {
  [PropertyType.Apartment]: 'Daire',
  [PropertyType.Residence]: 'Rezidans',
  [PropertyType.Villa]: 'Villa',
  [PropertyType.Farmhouse]: 'Çiftlik Evi',
  [PropertyType.Mansion]: 'Köşk',
  [PropertyType.WaterSideHouse]: 'Sahil Evi',
  [PropertyType.SummerHouse]: 'Yazlık',
  [PropertyType.Cooperative]: 'Kooperatif',
  [PropertyType.Prefabricated]: 'Prefabrik',
  [PropertyType.Detached]: 'Müstakil Ev',
};

const heatingTypeLabels: Record<HeatingType, string> = {
  [HeatingType.Individual]: 'Kombi',
  [HeatingType.Central]: 'Merkezi',
  [HeatingType.FloorHeating]: 'Yerden Isıtma',
  [HeatingType.AirConditioning]: 'Klima',
  [HeatingType.FuelOil]: 'Fuel-Oil',
  [HeatingType.Coal]: 'Kömür',
  [HeatingType.NaturalGas]: 'Doğalgaz',
  [HeatingType.Electric]: 'Elektrik',
  [HeatingType.Solar]: 'Güneş Enerjisi',
  [HeatingType.Geothermal]: 'Jeotermal',
  [HeatingType.Fireplace]: 'Şömine',
  [HeatingType.None]: 'Isıtma Yok',
};

const buildingStatusLabels: Record<BuildingStatus, string> = {
  [BuildingStatus.Zero]: 'Sıfır',
  [BuildingStatus.SecondHand]: '2. El',
  [BuildingStatus.UnderConstruction]: 'İnşaat',
  [BuildingStatus.Renovated]: 'Yenilenmiş',
};

const usageStatusLabels: Record<UsageStatus, string> = {
  [UsageStatus.Empty]: 'Boş',
  [UsageStatus.TenantOccupied]: 'Kiracılı',
  [UsageStatus.OwnerOccupied]: 'Mülk Sahibi',
};

const deedStatusLabels: Record<DeedStatus, string> = {
  [DeedStatus.Title]: 'Kat Mülkiyetli',
  [DeedStatus.SharedTitle]: 'Kat İrtifaklı',
  [DeedStatus.Cooperative]: 'Hisseli',
  [DeedStatus.Construction]: 'İrtifaklı',
  [DeedStatus.RightOfResidence]: 'İskanlı',
  [DeedStatus.Other]: 'Diğer',
};

const facingDirectionLabels: Record<FacingDirection, string> = {
  [FacingDirection.North]: 'Kuzey',
  [FacingDirection.South]: 'Güney',
  [FacingDirection.East]: 'Doğu',
  [FacingDirection.West]: 'Batı',
  [FacingDirection.NorthEast]: 'Kuzeydoğu',
  [FacingDirection.NorthWest]: 'Kuzeybatı',
  [FacingDirection.SouthEast]: 'Güneydoğu',
  [FacingDirection.SouthWest]: 'Güneybatı',
};

const getCurrencySymbol = (val: Currency) => {
  if (val === Currency.TRY) return '₺';
  if (val === Currency.USD) return '$';
  if (val === Currency.EUR) return '€';
  return '₺';
};

export default function AdminPanel() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isAuthLoading = useAppSelector(selectIsLoading);

  const listings = useAppSelector(selectAdminListings);
  const filters = useAppSelector(selectAdminFilters);
  const isLoading = useAppSelector(selectAdminLoading);
  const isUpdating = useAppSelector(selectAdminUpdating);
  const error = useAppSelector(selectAdminError);

  const [localFilters, setLocalFilters] = useState<AdminListingFilter>(filters);
  const [adminModerationRules, setAdminModerationRules] = useState<AdminModerationRules>({
    isAutomataEnabled: false,
  });
  const [isAutoProcessing, setIsAutoProcessing] = useState<boolean>(false);
  const [isRuleLoading, setIsRuleLoading] = useState<boolean>(false);
  const [ruleError, setRuleError] = useState<string | null>(null);
  const [blockedInput, setBlockedInput] = useState<string>('');
  const [selectedListing, setSelectedListing] = useState<ListingResponseDto | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  // Mesaj gönderme modal state'leri
  const [messageModal, setMessageModal] = useState<{
    isOpen: boolean;
    action: 'approve' | 'reject' | 'activate' | 'revoke' | null;
    listingId: number | null;
    listingTitle: string;
  }>({
    isOpen: false,
    action: null,
    listingId: null,
    listingTitle: '',
  });
  const [messageType, setMessageType] = useState<'auto' | 'custom'>('auto');
  const [customMessage, setCustomMessage] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [activeTab, setActiveTab] = useState<'pending' | 'rejected'>('pending');

  // Kullanıcı yönetimi state'leri
  const [userSearchTerm, setUserSearchTerm] = useState<string>('');
  const [searchedUser, setSearchedUser] = useState<UserDto | null>(null);
  const [isUserSearching, setIsUserSearching] = useState<boolean>(false);
  const [userSearchError, setUserSearchError] = useState<string | null>(null);
  const [isTogglingStatus, setIsTogglingStatus] = useState<boolean>(false);

  // Admin moderasyon kurallarını backend'den yükle
  useEffect(() => {
    const loadRules = async () => {
      setIsRuleLoading(true);
      setRuleError(null);
      try {
        const result = await getAdminModerationRuleApi();
        if (result) {
          setAdminModerationRules({
            blockedKeywords: result.blockedKeywords ?? [],
            isAutomataEnabled: result.isAutomataEnabled,
          });
        }
      } catch (err) {
        console.error('Admin moderasyon kuralı yükleme hatası', err);
        setRuleError('Admin moderasyon kuralı yüklenemedi');
      } finally {
        setIsRuleLoading(false);
      }
    };
    loadRules();
  }, []);

  // Middleware handles initial redirect, but keep this for mid-session changes
  useEffect(() => {
    if (isAuthenticated && user && !user.isAdmin) {
      router.push('/');
    }
  }, [isAuthenticated, router, user]);

  useEffect(() => {
    if (user?.isAdmin) {
      dispatch(fetchAdminListings(undefined));
    }
  }, [dispatch, user?.isAdmin]);

  const handleRefresh = () => {
    dispatch(fetchAdminListings(undefined));
  };

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleFilterChange = (key: keyof AdminListingFilter, value: unknown) => {
    setLocalFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleRuleChange = (key: keyof AdminModerationRules, value: unknown) => {
    setAdminModerationRules((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddBlockedKeyword = () => {
    const keyword = blockedInput.trim();
    if (!keyword) return;
    setAdminModerationRules((prev) => ({
      ...prev,
      blockedKeywords: [...(prev.blockedKeywords ?? []), keyword],
    }));
    setBlockedInput('');
    setRuleError(null);
  };

  const handleRemoveBlockedKeyword = (keyword: string) => {
    setAdminModerationRules((prev) => ({
      ...prev,
      blockedKeywords: (prev.blockedKeywords ?? []).filter((k) => k !== keyword),
    }));
  };

  const handleSearch = async () => {
    const searchTerm = localFilters.searchTerm?.trim();
    if (searchTerm && /^\d{6,}$/.test(searchTerm)) {
      setIsDetailLoading(true);
      setSelectedListing(null);
      try {
        const result = await getAdminListingByNumberApi(searchTerm);
        if (result.success && result.listing) {
          setSelectedListing(result);
          setLocalFilters({ ...localFilters, searchTerm: '' });
        } else {
          alert(result.message || 'İlan bulunamadı');
        }
      } catch (error) {
        console.error('İlan detay getirme hatası:', error);
        alert('İlan detayları getirilirken bir hata oluştu');
      } finally {
        setIsDetailLoading(false);
      }
      return;
    }
    dispatch(setFilters(localFilters));
    dispatch(fetchAdminListings(localFilters));
  };

  const openMessageModal = (action: 'approve' | 'reject' | 'activate' | 'revoke', listingId: number, listingTitle: string) => {
    setMessageModal({ isOpen: true, action, listingId, listingTitle });
    setMessageType('auto');
    setCustomMessage('');
  };

  const closeMessageModal = () => {
    setMessageModal({ isOpen: false, action: null, listingId: null, listingTitle: '' });
    setMessageType('auto');
    setCustomMessage('');
  };

  const getAutoMessage = (action: 'approve' | 'reject' | 'activate' | 'revoke'): string => {
    switch (action) {
      case 'approve': return 'İlanınız incelendi ve onaylandı. Artık yayında!';
      case 'reject': return 'İlanınız incelendi ancak site kurallarına uygun olmadığı için reddedildi. Lütfen ilan detaylarını kontrol edip tekrar deneyin.';
      case 'activate': return 'İlanınız yeniden yayına alındı.';
      case 'revoke': return 'İlanınız yayından kaldırıldı.';
      default: return '';
    }
  };

  const handleActionWithMessage = async () => {
    if (!messageModal.listingId || !messageModal.action) return;
    const message = messageType === 'auto' ? getAutoMessage(messageModal.action) : customMessage;
    if (messageType === 'custom' && !customMessage.trim()) {
      alert('Lütfen bir mesaj yazın veya otomatik mesaj seçeneğini kullanın.');
      return;
    }
    closeMessageModal();
    try {
      switch (messageModal.action) {
        case 'approve': await handleApproveAction(messageModal.listingId, message); break;
        case 'reject': await handleRejectAction(messageModal.listingId, message); break;
        case 'activate': await handleActivateAction(messageModal.listingId, message); break;
        case 'revoke': await handleRevokeAction(messageModal.listingId, message); break;
      }
    } catch (error: any) {
      alert(`İşlem sırasında hata oluştu: ${error?.message || 'Bilinmeyen hata'}`);
    }
  };

  const handleApproveAction = async (listingId: number, message: string) => {
    await dispatch(approveListing({ listingId, auto: false })).unwrap();
    dispatch(fetchAdminListings(undefined));
    if (selectedListing?.listing) {
      const refreshResult = await getAdminListingByNumberApi(selectedListing.listing.listingNumber);
      if (refreshResult.success && refreshResult.listing) setSelectedListing(refreshResult);
    }
  };

  const handleRejectAction = async (listingId: number, message: string) => {
    await dispatch(rejectListing({ listingId, note: message })).unwrap();
    dispatch(fetchAdminListings(undefined));
    if (selectedListing?.listing) {
      const refreshResult = await getAdminListingByNumberApi(selectedListing.listing.listingNumber);
      if (refreshResult.success && refreshResult.listing) setSelectedListing(refreshResult);
    }
  };

  const handleActivateAction = async (listingId: number, message: string) => {
    await dispatch(updateListingStatus({ listingId, status: ListingStatus.Active })).unwrap();
    if (selectedListing?.listing) {
      const refreshResult = await getAdminListingByNumberApi(selectedListing.listing.listingNumber);
      if (refreshResult.success && refreshResult.listing) setSelectedListing(refreshResult);
    }
    dispatch(fetchAdminListings(undefined));
  };

  const handleRevokeAction = async (listingId: number, message: string) => {
    await dispatch(updateListingStatus({ listingId, status: ListingStatus.Inactive })).unwrap();
    if (selectedListing?.listing) {
      const refreshResult = await getAdminListingByNumberApi(selectedListing.listing.listingNumber);
      if (refreshResult.success && refreshResult.listing) setSelectedListing(refreshResult);
    }
    dispatch(fetchAdminListings(undefined));
  };

  const handleApprove = async (listingId: number, listingTitle: string = 'Bu ilan') => {
    openMessageModal('approve', listingId, listingTitle);
  };

  const handleReject = async (listingId: number, listingTitle: string = 'Bu ilan') => {
    openMessageModal('reject', listingId, listingTitle);
  };

  const handleReopen = async (listingId: number) => {
    if (confirm('Bu ilanı tekrar açmak istediğinizden emin misiniz?')) {
      try {
        await dispatch(reopenListing({ listingId })).unwrap();
        dispatch(fetchAdminListings(undefined));
      } catch (error: any) {
        alert(`İlan tekrar açılırken hata oluştu: ${error?.message || 'Bilinmeyen hata'}`);
      }
    }
  };

  const handleRevokeApproval = async (listingId: number, listingTitle: string = 'Bu ilan') => {
    openMessageModal('revoke', listingId, listingTitle);
  };

  const handleActivateListing = async (listingId: number, listingTitle: string = 'Bu ilan') => {
    openMessageModal('activate', listingId, listingTitle);
  };

  const handleLogout = async () => {
    await dispatch(logoutAsync()).unwrap();
    router.push('/login');
  };

  const handleUserSearch = async () => {
    const term = userSearchTerm.trim().toLowerCase();
    if (!term) {
      setUserSearchError('Lütfen bir e-posta adresi girin');
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(term)) {
      setUserSearchError('Geçerli bir e-posta adresi girin');
      return;
    }

    setIsUserSearching(true);
    setUserSearchError(null);
    setSearchedUser(null);

    try {
      console.log('🔍 Kullanıcı aranıyor:', term);
      const response = await findUserByEmailApi(term);
      console.log('📥 API yanıtı:', response);

      if (response.success && response.user) {
        setSearchedUser(response.user);
        setUserSearchError(null);
        console.log('✅ Kullanıcı bulundu:', response.user);
      } else {
        const errorMsg = response.message || 'Kullanıcı bulunamadı';
        setUserSearchError(errorMsg);
        console.log('❌ Kullanıcı bulunamadı:', errorMsg);
      }
    } catch (err: any) {
      console.error('❌ Kullanıcı arama hatası:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Arama sırasında bir hata oluştu';
      setUserSearchError(errorMessage);
    } finally {
      setIsUserSearching(false);
    }
  };

  const handleToggleUserStatus = async () => {
    if (!searchedUser) {
      console.warn('⚠️ Toggle çağrıldı ama searchedUser null');
      return;
    }

    // Kullanıcıya onay sor
    const action = searchedUser.isActive ? 'pasif' : 'aktif';
    const confirmMessage = `${searchedUser.name} ${searchedUser.surname} (${searchedUser.email}) kullanıcısını ${action} yapmak istediğinizden emin misiniz?`;

    if (!confirm(confirmMessage)) {
      console.log('🚫 Kullanıcı işlemi iptal etti');
      return;
    }

    setIsTogglingStatus(true);
    console.log('🔄 Kullanıcı durumu değiştiriliyor:', {
      userId: searchedUser.id,
      currentStatus: searchedUser.isActive,
      targetStatus: !searchedUser.isActive
    });

    try {
      const response = await toggleAdminUserStatusApi(searchedUser.id);
      console.log('📥 Toggle API yanıtı:', response);

      if (response.success && response.user) {
        // State'i güncelle
        setSearchedUser(response.user);

        // Başarı mesajı
        const statusText = response.user.isActive ? 'aktif' : 'pasif';
        alert(`✅ ${response.message || `Kullanıcı başarıyla ${statusText} yapıldı`}`);

        console.log('✅ Kullanıcı durumu güncellendi:', response.user);

        // Eğer ilanlar da pasif olduysa ana listeyi yenileyelim
        if (!response.user.isActive) {
          console.log('📋 Kullanıcı pasif yapıldı, ilanlar yenileniyor...');
          dispatch(fetchAdminListings(undefined));
        }
      } else {
        const errorMsg = response.message || 'Durum güncellenirken hata oluştu';
        alert(`❌ ${errorMsg}`);
        console.error('❌ Toggle başarısız:', errorMsg);
      }
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || err?.message || 'İşlem sırasında bir hata oluştu';
      alert(`❌ ${errorMsg}`);
      console.error('❌ Toggle hatası:', err);
    } finally {
      setIsTogglingStatus(false);
    }
  };

  const handleSaveRules = async () => {
    setIsRuleLoading(true);
    setRuleError(null);
    try {
      const payload: AdminModerationRuleDto = {
        isAutomataEnabled: adminModerationRules.isAutomataEnabled ?? false,
        blockedKeywords: adminModerationRules.blockedKeywords,
      };
      const saved = await saveAdminModerationRuleApi(payload);
      setAdminModerationRules({ ...adminModerationRules, ...saved });
      if (saved.isAutomataEnabled) {
        setIsAutoProcessing(true);
        dispatch(fetchAdminListings(undefined));
        setIsAutoProcessing(false);
        alert('Kurallar kaydedildi ve otomatik onaylama sistemi aktif edildi.');
      } else {
        alert('Kurallar başarıyla kaydedildi!');
      }
    } catch (err) {
      setRuleError('Oto-onay kuralı kaydedilemedi');
    } finally {
      setIsRuleLoading(false);
    }
  };

  const renderStatus = (status: ListingStatus) => (
    <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest leading-none ring-1 transition-all ${statusBadges[status]}`}>
      {statusLabels[status]}
    </span>
  );

  const renderRow = (listing: ListingListDto) => (
    <div key={listing.id} className="group bg-white/70 backdrop-blur-xl rounded-2xl border border-white/40 p-4 shadow-sm hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col lg:flex-row gap-4 items-center">
        {/* Info Column */}
        <div className="flex-1 space-y-2 w-full">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black text-blue-500 tracking-widest uppercase">#{listing.listingNumber}</span>
            <div className="h-px w-6 bg-slate-100" />
            <span className="text-[9px] font-black text-slate-400 tracking-widest uppercase">
              {new Date(listing.createdAt).toLocaleDateString('tr-TR')}
            </span>
          </div>
          <h3 className="text-sm font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors uppercase truncate max-w-md">{listing.title}</h3>
          <div className="flex items-center gap-1 text-slate-500">
            <MapPin className="w-3 h-3" />
            <p className="text-[9px] font-black uppercase tracking-tight">
              {listing.city} / {listing.district}
            </p>
          </div>
        </div>

        {/* User & Price Column */}
        <div className="flex items-center justify-between lg:justify-end gap-6 w-full lg:w-auto">
          <div className="space-y-0.5 lg:text-right">
            <p className="text-[8px] font-black text-slate-400 tracking-widest uppercase">FİYAT</p>
            <p className="text-base font-black text-slate-900 tracking-tighter">
              {listing.price.toLocaleString('tr-TR')} <span className="text-[10px]">₺</span>
            </p>
          </div>
          <div className="w-px h-6 bg-slate-100 hidden lg:block mx-1" />
          <div className="space-y-0.5 lg:text-right">
            <p className="text-[8px] font-black text-slate-400 tracking-widest uppercase">İLAN SAHİBİ</p>
            <p className="text-[10px] font-black text-slate-800 uppercase truncate max-w-[120px]">
              {listing.ownerName} {listing.ownerSurname}
            </p>
          </div>
        </div>

        {/* Actions Column */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="flex gap-2 w-full lg:w-auto">
            {listing.status === ListingStatus.Rejected ? (
              <button
                onClick={() => handleReopen(listing.id)}
                disabled={isUpdating}
                className="flex-1 lg:w-28 h-9 rounded-xl bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest shadow shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50"
              >
                İNCELE
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleApprove(listing.id, listing.title)}
                  disabled={isUpdating}
                  className="flex-1 lg:w-24 h-9 rounded-xl bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest shadow shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50"
                >
                  ONAYLA
                </button>
                <button
                  onClick={() => handleReject(listing.id, listing.title)}
                  disabled={isUpdating}
                  className="flex-1 lg:w-24 h-9 rounded-xl bg-rose-600 text-white text-[9px] font-black uppercase tracking-widest shadow shadow-rose-100 hover:bg-rose-700 transition-all active:scale-95 disabled:opacity-50"
                >
                  REDDET
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {listing.status === ListingStatus.Rejected && listing.rejectionReason && (
        <div className="mt-3 p-3 rounded-xl bg-rose-50/50 border border-rose-100 flex gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <p className="text-[9px] font-bold text-rose-800 uppercase tracking-tight leading-relaxed line-clamp-1">HATA: {listing.rejectionReason}</p>
        </div>
      )}
    </div>
  );

  if (!isAuthenticated || !user?.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#171F1C]">
      {/* Full-Width Deep Survey Pine Admin Header */}
      <header className="sticky top-0 z-40 bg-[#152520] text-[#F5F3EE] border-b border-[#263C34]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="w-9 h-9 rounded-lg bg-[#1B6B50] border border-[#2C8A69]/60 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-[#F5F3EE]" />
            </Link>
            <div>
              <h1 className="font-display text-base sm:text-lg font-bold tracking-tight leading-none text-[#F5F3EE]">
                RealEstimate Moderasyon
              </h1>
              <p className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#8FB0A2] mt-0.5">
                ADMİN YÖNETİM KONSOLU
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/panel"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E332C] border border-[#2C463D] text-xs font-semibold text-[#D6E5DE] hover:bg-[#274138] transition-colors"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#5FD0A5]" />
              <span>Kullanıcı Paneli</span>
            </Link>
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#A4B8AF] hover:text-white transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Siteye Dön</span>
            </Link>
            <div className="hidden sm:block w-px h-6 bg-[#263C34]" />
            <div className="hidden sm:flex items-center gap-2.5">
              <div className="text-right">
                <p className="text-xs font-semibold text-[#F5F3EE] leading-none">
                  {user.name} {user.surname}
                </p>
                <p className="font-mono-tabular text-[10px] text-[#5FD0A5] mt-1">ADMİN</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-[#1B6B50] border border-[#2C8A69] flex items-center justify-center text-xs font-bold text-[#F5F3EE] overflow-hidden shrink-0">
                {user?.profilePictureUrl ? (
                  <img
                    src={user.profilePictureUrl}
                    alt={`${user.name} ${user.surname}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>
                    {`${user.name?.[0] ?? ''}${user.surname?.[0] ?? ''}`.toUpperCase() || 'A'}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#2A2220] hover:bg-[#C24D2C] border border-[#45312C] text-xs font-semibold text-[#F5F3EE] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

          {/* Left Column: Moderation Controls */}
          <aside className="xl:col-span-3 space-y-5">

            {/* Search by Listing Number */}
            <div className="bg-[#FCFBF8] rounded-2xl border border-[#DDD7CA] p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#171F1C]">
                İlan Numarasıyla Sorgula
              </h2>
              <div className="relative">
                <input
                  value={localFilters.searchTerm ?? ''}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="İlan No giriniz..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] focus:bg-[#FCFBF8] focus:border-[#1B6B50] outline-none font-mono-tabular text-xs font-medium text-[#171F1C] placeholder:text-[#7A847F] transition-colors"
                />
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6762]" />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                disabled={isDetailLoading}
                className="w-full h-10 rounded-xl bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isDetailLoading ? 'Aranıyor...' : 'İlanı Bul'}
              </button>
            </div>

            {/* Auto Moderation Rules */}
            <div className="bg-[#FCFBF8] rounded-2xl border border-[#DDD7CA] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[#171F1C]">
                  Otomatik Moderasyon
                </h2>
                <span
                  className={`font-mono-tabular px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                    adminModerationRules.isAutomataEnabled
                      ? 'bg-[#E3F1EB] text-[#124B38]'
                      : 'bg-[#ECE8DF] text-[#5C6762]'
                  }`}
                >
                  {adminModerationRules.isAutomataEnabled ? 'AÇIK' : 'KAPALI'}
                </span>
              </div>

              <div className="space-y-3.5">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] cursor-pointer hover:border-[#1B6B50] transition-colors">
                  <input
                    type="checkbox"
                    checked={adminModerationRules.isAutomataEnabled ?? false}
                    onChange={(e) => handleRuleChange('isAutomataEnabled', e.target.checked)}
                    className="w-4 h-4 rounded border-[#C4BCAC] accent-[#1B6B50]"
                  />
                  <span className="text-xs font-semibold text-[#171F1C]">
                    Kurallara uyanları otomatik onayla
                  </span>
                </label>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#48544F]">
                    Yasaklı Kelimeler
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      value={blockedInput}
                      onChange={(e) => setBlockedInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddBlockedKeyword()}
                      placeholder="Kelime ekle..."
                      className="flex-1 h-9 px-3 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] focus:bg-[#FCFBF8] focus:border-[#1B6B50] outline-none text-xs text-[#171F1C] placeholder:text-[#7A847F]"
                    />
                    <button
                      type="button"
                      onClick={handleAddBlockedKeyword}
                      aria-label="Yasaklı kelime ekle"
                      className="w-9 h-9 rounded-xl bg-[#152520] hover:bg-[#1B6B50] text-[#F5F3EE] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {adminModerationRules.blockedKeywords?.map((k) => (
                      <span
                        key={k}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECE8DF] text-xs font-medium text-[#171F1C]"
                      >
                        <span>{k}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveBlockedKeyword(k)}
                          className="text-[#5C6762] hover:text-[#C24D2C] cursor-pointer"
                          aria-label={`${k} kelimesini kaldır`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveRules}
                  disabled={isRuleLoading}
                  className="w-full h-10 rounded-xl bg-[#152520] hover:bg-[#1E332C] text-[#F5F3EE] font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isRuleLoading ? 'Kaydediliyor...' : 'Kuralları Kaydet'}
                </button>
              </div>
            </div>

            {/* User Management */}
            <div className="bg-[#FCFBF8] rounded-2xl border border-[#DDD7CA] p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-[#171F1C]">
                  Kullanıcı Yönetimi
                </h2>
                {searchedUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchedUser(null);
                      setUserSearchTerm('');
                      setUserSearchError(null);
                    }}
                    className="text-xs font-semibold text-[#5C6762] hover:text-[#C24D2C] transition-colors cursor-pointer"
                  >
                    Temizle
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <div className="relative">
                  <input
                    value={userSearchTerm}
                    onChange={(e) => {
                      setUserSearchTerm(e.target.value);
                      if (userSearchError) setUserSearchError(null);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleUserSearch()}
                    placeholder="E-posta adresi..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] focus:bg-[#FCFBF8] focus:border-[#1B6B50] outline-none text-xs text-[#171F1C] placeholder:text-[#7A847F]"
                  />
                  <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6762]" />
                </div>

                <button
                  type="button"
                  onClick={handleUserSearch}
                  disabled={isUserSearching || !userSearchTerm.trim()}
                  className="w-full h-9 rounded-xl bg-[#152520] hover:bg-[#1E332C] text-[#F5F3EE] font-semibold text-xs transition-colors disabled:opacity-45 cursor-pointer"
                >
                  {isUserSearching ? 'Aranıyor...' : 'E-posta ile Bul'}
                </button>

                {userSearchError && (
                  <div className="p-3 rounded-xl bg-[#FCECE7] border border-[#E5B8AA] text-xs font-medium text-[#8E3219] text-center">
                    {userSearchError}
                  </div>
                )}

                {searchedUser && (
                  <div className="p-3.5 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#152520] text-[#F5F3EE] flex items-center justify-center text-xs font-bold overflow-hidden shrink-0">
                        {searchedUser.profilePictureUrl ? (
                          <img
                            src={searchedUser.profilePictureUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>
                            {`${searchedUser.name?.[0] ?? ''}${searchedUser.surname?.[0] ?? ''}`.toUpperCase() || 'U'}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#171F1C] truncate">
                          {searchedUser.name} {searchedUser.surname}
                        </p>
                        <p className="text-[11px] text-[#5C6762] truncate">{searchedUser.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#DDD7CA]">
                      <div>
                        <p className="text-[10px] font-medium text-[#5C6762]">Hesap Durumu</p>
                        <p
                          className={`font-mono-tabular text-xs font-bold mt-0.5 ${
                            searchedUser.isActive ? 'text-[#1B6B50]' : 'text-[#C24D2C]'
                          }`}
                        >
                          {searchedUser.isActive ? 'AKTİF' : 'PASİF'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleUserStatus}
                        disabled={isTogglingStatus}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                          searchedUser.isActive
                            ? 'bg-[#FCECE7] text-[#C24D2C] hover:bg-[#F7D7CD]'
                            : 'bg-[#E3F1EB] text-[#124B38] hover:bg-[#CCE5D9]'
                        }`}
                      >
                        {isTogglingStatus
                          ? 'İşleniyor...'
                          : searchedUser.isActive
                          ? 'Pasife Al'
                          : 'Aktif Et'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Right Column: Moderation Queue */}
          <main className="xl:col-span-9 space-y-5">

            {/* Queue Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FCFBF8] p-3.5 rounded-2xl border border-[#DDD7CA]">
              <div className="flex bg-[#ECE8DF] p-1 rounded-xl border border-[#DDD7CA] gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('pending');
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer font-mono-tabular ${
                    activeTab === 'pending'
                      ? 'bg-[#152520] text-[#F5F3EE]'
                      : 'text-[#48544F] hover:text-[#171F1C]'
                  }`}
                >
                  Bekleyenler ({listings.filter((l) => l.status === ListingStatus.Pending).length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('rejected');
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer font-mono-tabular ${
                    activeTab === 'rejected'
                      ? 'bg-[#C24D2C] text-[#F5F3EE]'
                      : 'text-[#48544F] hover:text-[#171F1C]'
                  }`}
                >
                  Reddedilenler (
                  {listings.filter((l) => l.status === ListingStatus.Rejected).length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefresh}
                  title="Listeyi yenile"
                  aria-label="Listeyi yenile"
                  className="w-9 h-9 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] text-[#48544F] hover:text-[#1B6B50] hover:border-[#1B6B50] transition-colors flex items-center justify-center cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
                    setCurrentPage(1);
                  }}
                  className="h-9 px-3.5 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] text-xs font-semibold text-[#171F1C] hover:border-[#1B6B50] transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Filter className="w-3.5 h-3.5 text-[#1B6B50]" />
                  <span>{sortOrder === 'newest' ? 'En Yeni' : 'En Eski'}</span>
                </button>
              </div>
            </div>

            {/* Selected Listing Detail Accordion - Compact */}
            {selectedListing && selectedListing.listing && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <Accordion type="single" className="w-full" defaultValue="listing-detail">
                  <AccordionItem value="listing-detail" className="bg-slate-900 rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden p-2">
                    <AccordionTrigger className="px-8 py-5 hover:no-underline text-white group focus:ring-0 focus:outline-none hover:bg-white/5 bg-transparent rounded-[2rem] transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                          <Eye className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-left">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-blue-400 tracking-[0.2em] uppercase">MÜLK DETAYLARI</span>
                            <div className="h-px w-8 bg-blue-400/20" />
                            <span className="text-[10px] font-black text-white/40 tracking-widest uppercase">#{selectedListing.listing.listingNumber}</span>
                          </div>
                          <h4 className="text-xl font-black uppercase tracking-tight mt-0.5">{selectedListing.listing.title}</h4>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="p-0 px-8 pb-8 text-white/90">
                      <div className="space-y-6">
                        {/* Upper Section: Stats & Specs */}
                        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                          {/* Financials Column */}
                          <div className="xl:col-span-1 space-y-4">
                            <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10 space-y-4">
                              <div>
                                <p className="text-[10px] font-black text-white/40 tracking-widest uppercase mb-1">FİYAT</p>
                                <p className="text-3xl font-black text-blue-400 tracking-tighter">
                                  {selectedListing.listing.price.toLocaleString('tr-TR')} {getCurrencySymbol(selectedListing.listing.currency)}
                                </p>
                              </div>
                              <div className="space-y-2 border-t border-white/10 pt-4">
                                {selectedListing.listing.monthlyDues && (
                                  <div className="flex justify-between items-center text-[10px] font-black text-white/40 uppercase tracking-widest">
                                    <span>AİDAT</span>
                                    <span className="text-white/80">{selectedListing.listing.monthlyDues.toLocaleString('tr-TR')} {getCurrencySymbol(selectedListing.listing.currency)}</span>
                                  </div>
                                )}
                                {selectedListing.listing.deposit && (
                                  <div className="flex justify-between items-center text-[10px] font-black text-white/40 uppercase tracking-widest">
                                    <span>DEPOZİTO</span>
                                    <span className="text-white/80">{selectedListing.listing.deposit.toLocaleString('tr-TR')} {getCurrencySymbol(selectedListing.listing.currency)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between items-center text-[10px] font-black text-white/40 uppercase tracking-widest">
                                  <span>KONUM</span>
                                  <span className="text-white/80">{selectedListing.listing.city} / {selectedListing.listing.district}</span>
                                </div>
                              </div>
                            </div>

                            <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10 space-y-4">
                              <p className="text-[10px] font-black text-white/40 tracking-widest uppercase mb-1">MÜLK ÖZELLİKLERİ</p>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col">
                                  <span className="text-[9px] font-bold text-white/30 uppercase">TAPU</span>
                                  <span className="text-[10px] font-black uppercase text-white/90">{deedStatusLabels[selectedListing.listing.deedStatus || DeedStatus.Other]}</span>
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-[9px] font-bold text-white/30 uppercase">KULLANIM</span>
                                  <span className="text-[10px] font-black uppercase text-white/90">{usageStatusLabels[selectedListing.listing.usageStatus || UsageStatus.Empty]}</span>
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-[9px] font-bold text-white/30 uppercase">KREDİYE UYGUN</span>
                                  <span className={`text-[10px] font-black uppercase ${selectedListing.listing.isSuitableForCredit ? 'text-emerald-400' : 'text-rose-400'}`}>{selectedListing.listing.isSuitableForCredit ? 'EVET' : 'HAYIR'}</span>
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-[9px] font-bold text-white/30 uppercase">TAKASA UYGUN</span>
                                  <span className={`text-[10px] font-black uppercase ${selectedListing.listing.isSuitableForTrade ? 'text-emerald-400' : 'text-rose-400'}`}>{selectedListing.listing.isSuitableForTrade ? 'EVET' : 'HAYIR'}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Specifications Grid Column */}
                          <div className="xl:col-span-2 space-y-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {[
                                { label: 'Oda Sayısı', value: selectedListing.listing.roomCount || '-', icon: <Home className="w-4 h-4" /> },
                                { label: 'Net Alan', value: `${selectedListing.listing.netSquareMeters || '-'} m²`, icon: <Maximize2 className="w-4 h-4" /> },
                                { label: 'Brüt Alan', value: `${selectedListing.listing.grossSquareMeters || '-'} m²`, icon: <Maximize2 className="w-4 h-4" /> },
                                { label: 'Banyo', value: selectedListing.listing.bathroomCount || '-', icon: <Droplets className="w-4 h-4" /> },
                                { label: 'Bina Yaşı', value: selectedListing.listing.buildingAge || '0', icon: <Calendar className="w-4 h-4" /> },
                                { label: 'Kat / Toplam Kat', value: `${selectedListing.listing.floorNumber || '-'}/${selectedListing.listing.totalFloors || '-'}`, icon: <Hash className="w-4 h-4" /> },
                                { label: 'Isıtma', value: heatingTypeLabels[selectedListing.listing.heatingType || HeatingType.None], icon: <Wind className="w-4 h-4" /> },
                                { label: 'Cephe', value: facingDirectionLabels[selectedListing.listing.facingDirection || FacingDirection.North], icon: <ArrowRightLeft className="w-4 h-4" /> },
                                { label: 'Yapı Durumu', value: buildingStatusLabels[selectedListing.listing.buildingStatus || BuildingStatus.SecondHand], icon: <ShieldCheck className="w-4 h-4" /> },
                                { label: 'Pazarlık', value: selectedListing.listing.isNegotiable ? 'VAR' : 'YOK', icon: <ArrowRightLeft className="w-4 h-4" /> }
                              ].map((spec, i) => (
                                <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center group hover:bg-white/10 transition-colors">
                                  <div className="text-blue-400 mb-2">{spec.icon}</div>
                                  <p className="text-[8px] font-black text-white/30 uppercase tracking-widest mb-1">{spec.label}</p>
                                  <span className="text-[11px] font-black text-white uppercase">{spec.value}</span>
                                </div>
                              ))}
                            </div>

                            <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10">
                              <p className="text-[10px] font-black text-white/40 tracking-widest uppercase mb-3">AÇIKLAMA</p>
                              <div className="max-h-48 overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-white/10">
                                <p className="text-xs font-medium leading-relaxed text-white/70 whitespace-pre-line">{selectedListing.listing.description}</p>
                              </div>
                            </div>
                          </div>

                          {/* Images Column */}
                          <div className="xl:col-span-1 space-y-4 flex flex-col">
                            <div className="flex-1 bg-white/5 rounded-[2rem] border border-white/10 p-5 flex flex-col">
                              <p className="text-[10px] font-black text-white/40 tracking-widest uppercase mb-4">GÖRSELLER ({selectedListing.listing.images.length})</p>
                              <div className="grid grid-cols-2 gap-3 overflow-y-auto max-h-[400px] pr-2 scrollbar-thin scrollbar-thumb-white/10">
                                {selectedListing.listing.images?.map((img, idx) => (
                                  <img key={idx} src={img.imageUrl} className="w-full aspect-square object-cover rounded-2xl border border-white/10 hover:scale-105 transition-transform cursor-pointer" />
                                ))}
                              </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                              <button
                                onClick={() => { handleApprove(selectedListing.listing!.id, selectedListing.listing!.title); setSelectedListing(null); }}
                                className="flex-1 h-14 rounded-2xl bg-emerald-600 text-white text-[11px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/40 active:scale-95"
                              >
                                ONAYLA
                              </button>
                              <button
                                onClick={() => { handleReject(selectedListing.listing!.id, selectedListing.listing!.title); setSelectedListing(null); }}
                                className="flex-1 h-14 rounded-2xl bg-rose-600 text-white text-[11px] font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-lg shadow-rose-900/40 active:scale-95"
                              >
                                REDDET
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            )}

            {/* List Results */}
            <div className="space-y-4 min-h-[600px]">
              {isLoading ? (
                <div className="h-64 flex flex-col items-center justify-center gap-4">
                  <div className="animate-spin h-10 w-10 rounded-full border-4 border-slate-200 border-t-blue-600" />
                  <p className="text-[10px] font-black text-slate-400 tracking-widest uppercase">VERİLER YÜKLENİYOR...</p>
                </div>
              ) : (() => {
                const filteredByTab = listings.filter(l => activeTab === 'pending' ? l.status === ListingStatus.Pending : l.status === ListingStatus.Rejected);
                const sortedListings = sortOrder === 'newest' ? [...filteredByTab].reverse() : [...filteredByTab];
                const totalPages = Math.ceil(sortedListings.length / itemsPerPage);
                const currentListings = sortedListings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

                if (sortedListings.length === 0) {
                  return (
                    <div className="bg-[#FCFBF8] rounded-2xl border border-[#DDD7CA] overflow-hidden survey-contours-light">
                      <div className="px-6 py-16 text-center max-w-md mx-auto space-y-3">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto border ${
                            activeTab === 'pending'
                              ? 'bg-[#FBF3E0] border-[#E3CE9E] text-[#A97617]'
                              : 'bg-[#FCECE7] border-[#E5B8AA] text-[#C24D2C]'
                          }`}
                        >
                          {activeTab === 'pending' ? (
                            <Clock className="w-7 h-7" />
                          ) : (
                            <XCircle className="w-7 h-7" />
                          )}
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#171F1C]">
                          {activeTab === 'pending'
                            ? 'Onay bekleyen ilan yok'
                            : 'Reddedilmiş ilan kaydı yok'}
                        </h3>
                        <p className="text-sm text-[#5C6762]">
                          {activeTab === 'pending'
                            ? 'Tüm gönderimler incelendi veya henüz yeni moderasyon kaydı düşmedi.'
                            : 'Kural ihlali veya manuel inceleme sonucu reddedilmiş bir ilan bulunmuyor.'}
                        </p>
                      </div>
                      <div className="px-6 py-3 bg-[#ECE8DF]/80 border-t border-[#DDD7CA] flex items-center justify-between text-xs text-[#5C6762] font-mono-tabular">
                        <span>KUYRUK: 0 KAYIT</span>
                        <span>
                          OTO-ONAY: {adminModerationRules.isAutomataEnabled ? 'AÇIK' : 'KAPALI'}
                        </span>
                      </div>
                    </div>
                  );
                }

                return (
                  <>
                    <div className="grid grid-cols-1 gap-4">
                      {currentListings.map(renderRow)}
                    </div>

                    {/* Shadcn/ui Pagination */}
                    {totalPages > 1 && (
                      <div className="mt-12 flex flex-col items-center gap-6">
                        <p className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase bg-white/70 backdrop-blur-sm px-6 py-2 rounded-full border border-white">SAYFA {currentPage} / {totalPages} • {sortedListings.length} İLAN</p>
                        <Pagination>
                          <PaginationContent className="bg-white/70 backdrop-blur-xl p-0.5 rounded-2xl border border-white/40 shadow-md">
                            <PaginationItem>
                              <PaginationPrevious onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} className={`h-9 w-9 rounded-xl ${currentPage === 1 ? 'pointer-events-none opacity-20' : 'cursor-pointer hover:bg-slate-50'}`} />
                            </PaginationItem>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                              <PaginationItem key={page}>
                                <PaginationLink onClick={() => setCurrentPage(page)} isActive={page === currentPage} className={`h-9 w-9 rounded-xl cursor-pointer font-bold text-[10px] ${page === currentPage ? 'bg-blue-600 text-white shadow shadow-blue-100' : 'hover:bg-slate-50'}`}>
                                  {page}
                                </PaginationLink>
                              </PaginationItem>
                            ))}
                            <PaginationItem>
                              <PaginationNext onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} className={`h-9 w-9 rounded-xl ${currentPage === totalPages ? 'pointer-events-none opacity-20' : 'cursor-pointer hover:bg-slate-50'}`} />
                            </PaginationItem>
                          </PaginationContent>
                        </Pagination>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </main>
        </div>
      </div >

      {/* Mesaj Gönderme Modal'ı */}
      {
        messageModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full p-8 space-y-6 animate-in zoom-in-95 duration-200 border border-white">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                </div>
                <button onClick={closeMessageModal} className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center hover:bg-slate-100 transition-colors">
                  <XCircle className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase leading-none">
                  {messageModal.action === 'approve' && 'İlan Onayı'}
                  {messageModal.action === 'reject' && 'İlan Reddi'}
                  {messageModal.action === 'activate' && 'Yayına Al'}
                  {messageModal.action === 'revoke' && 'Yayından Kaldır'}
                </h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                  İLAN: <span className="text-slate-900">{messageModal.listingTitle}</span>
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2 p-1 bg-slate-50 rounded-xl">
                  <button
                    onClick={() => setMessageType('auto')}
                    className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${messageType === 'auto' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
                  >
                    Şablon
                  </button>
                  <button
                    onClick={() => setMessageType('custom')}
                    className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${messageType === 'custom' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
                  >
                    Özel
                  </button>
                </div>

                {messageType === 'auto' ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 min-h-[80px] flex items-center">
                    <p className="text-[10px] font-bold text-slate-800 uppercase leading-relaxed tracking-tight">{messageModal.action && getAutoMessage(messageModal.action)}</p>
                  </div>
                ) : (
                  <textarea
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder="MESAJI YAZIN..."
                    className="w-full h-24 p-4 bg-slate-50 border-none ring-1 ring-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-[10px] font-bold uppercase resize-none"
                  />
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={closeMessageModal}
                  className="flex-1 h-11 rounded-2xl bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all"
                >
                  İPTAL
                </button>
                <button
                  onClick={handleActionWithMessage}
                  disabled={messageType === 'custom' && !customMessage.trim()}
                  className={`flex-1 h-11 rounded-2xl text-white text-[10px] font-black uppercase tracking-widest shadow-md transition-all active:scale-95 disabled:opacity-50 ${messageModal.action === 'approve' || messageModal.action === 'activate'
                    ? 'bg-emerald-600 shadow-emerald-100 hover:bg-emerald-700'
                    : 'bg-rose-600 shadow-rose-100 hover:bg-rose-700'}`}
                >
                  GÖNDER
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}

