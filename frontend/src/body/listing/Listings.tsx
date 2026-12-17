'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  LayoutGrid as LayoutGridIcon,
  List as ListIcon,
  AlertTriangle,
  Heart,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/body/redux/hooks';
import {
  fetchAllListings,
  searchListings,
  selectListings,
  selectPagination,
  selectListingLoading,
  selectListingError,
  clearError,
} from '@/body/redux/slices/listing/ListingSlice';
import {
  toggleFavorite,
  selectFavoriteIds,
  selectFavoriteToggling,
  selectFavoriteError,
  clearError as clearFavoriteError,
} from '@/body/redux/slices/favorite/FavoriteSlice';
import { selectIsAuthenticated, selectUser } from '@/body/redux/slices/auth/AuthSlice';
import {
  ListingSearchDto,
  ListingCategory,
  ListingType,
  ListingSortBy,
} from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import ListingCard from './components/ListingCard';
import SearchFilters from './components/SearchFilters';
import Pagination from './components/Pagination';
import EmptyState from './components/EmptyState';

export default function Listings() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const listings = useAppSelector(selectListings);
  const pagination = useAppSelector(selectPagination);
  const isLoading = useAppSelector(selectListingLoading);
  const error = useAppSelector(selectListingError);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectUser);
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const isToggling = useAppSelector(selectFavoriteToggling);
  const favoriteError = useAppSelector(selectFavoriteError);

  const favoriteIdSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const initialFilterState: ListingSearchDto = {
    searchTerm: undefined,
    listingNumber: undefined,
    type: undefined,
    category: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    city: undefined,
    roomCount: undefined,
    minSquareMeters: undefined,
    maxSquareMeters: undefined,
    minBuildingAge: undefined,
    maxBuildingAge: undefined,
    heatingType: undefined,
    buildingStatus: undefined,
    usageStatus: undefined,
    deedStatus: undefined,
    ownerType: undefined,
    sortBy: ListingSortBy.Newest,
    page: 1,
    pageSize: 8,
  };

  const [appliedFilters, setAppliedFilters] = useState<ListingSearchDto>(initialFilterState);
  const [filters, setFilters] = useState<ListingSearchDto>(initialFilterState);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const term = searchParams.get('search');

    const newParams = {
      type: type ? parseInt(type) : undefined,
      category: category ? parseInt(category) : undefined,
      searchTerm: term || undefined,
      page: 1,
    };

    setAppliedFilters((prev) => ({ ...prev, ...newParams }));
    setFilters((prev) => ({ ...prev, ...newParams }));

    if (term) setSearchTerm(term);
    else setSearchTerm('');
  }, [searchParams]);

  useEffect(() => {
    const hasFilters = !!(
      appliedFilters.type ||
      appliedFilters.category ||
      appliedFilters.minPrice ||
      appliedFilters.maxPrice ||
      appliedFilters.city ||
      appliedFilters.roomCount ||
      appliedFilters.searchTerm ||
      appliedFilters.listingNumber ||
      appliedFilters.minSquareMeters ||
      appliedFilters.maxSquareMeters ||
      appliedFilters.minBuildingAge ||
      appliedFilters.maxBuildingAge ||
      appliedFilters.heatingType ||
      appliedFilters.buildingStatus ||
      appliedFilters.usageStatus ||
      appliedFilters.deedStatus ||
      appliedFilters.ownerType
    );

    if (hasFilters) {
      dispatch(searchListings(appliedFilters));
    } else {
      dispatch(
        fetchAllListings({
          page: appliedFilters.page || 1,
          pageSize: appliedFilters.pageSize || 8,
        })
      );
    }
  }, [dispatch, appliedFilters]);

  const handleFilterChange = (key: keyof ListingSearchDto, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
      page: 1,
    }));
  };

  const handleSearch = useCallback(() => {
    setAppliedFilters({
      ...filters,
      searchTerm: searchTerm || undefined,
      page: 1,
    });
  }, [filters, searchTerm]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilters(initialFilterState);
    setAppliedFilters(initialFilterState);
  };

  const handlePageChange = (page: number) => {
    setAppliedFilters((prev) => ({ ...prev, page }));
    setFilters((prev) => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSortChange = (sortBy: ListingSortBy) => {
    setAppliedFilters((prev) => ({ ...prev, sortBy, page: 1 }));
    setFilters((prev) => ({ ...prev, sortBy, page: 1 }));
  };

  const handleFavoriteToggle = async (listingId: number) => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    try {
      await dispatch(toggleFavorite(listingId)).unwrap();
    } catch (err) {
      console.error('Favori toggle hatası:', err);
    }
  };

  const handleViewDetails = (listingId: number) => {
    router.push(`/listing/${listingId}`);
  };

  const activeChips = useMemo(() => {
    const chips: { label: string; onRemove: () => void }[] = [];
    if (appliedFilters.listingNumber) {
      chips.push({
        label: `İlan No: #${appliedFilters.listingNumber}`,
        onRemove: () => {
          setFilters((p) => ({ ...p, listingNumber: undefined }));
          setAppliedFilters((p) => ({ ...p, listingNumber: undefined, page: 1 }));
        },
      });
    }
    if (appliedFilters.type) {
      chips.push({
        label: appliedFilters.type === ListingType.ForSale ? 'Satılık' : 'Kiralık',
        onRemove: () => {
          setFilters((p) => ({ ...p, type: undefined }));
          setAppliedFilters((p) => ({ ...p, type: undefined, page: 1 }));
        },
      });
    }
    if (appliedFilters.category) {
      const catNames: Record<number, string> = {
        [ListingCategory.Residential]: 'Konut',
        [ListingCategory.Commercial]: 'İş Yeri',
        [ListingCategory.Land]: 'Arsa',
      };
      chips.push({
        label: catNames[appliedFilters.category] || 'Kategori',
        onRemove: () => {
          setFilters((p) => ({ ...p, category: undefined }));
          setAppliedFilters((p) => ({ ...p, category: undefined, page: 1 }));
        },
      });
    }
    if (appliedFilters.city) {
      chips.push({
        label: appliedFilters.city,
        onRemove: () => {
          setFilters((p) => ({ ...p, city: undefined }));
          setAppliedFilters((p) => ({ ...p, city: undefined, page: 1 }));
        },
      });
    }
    if (appliedFilters.roomCount) {
      chips.push({
        label: `${appliedFilters.roomCount} Oda`,
        onRemove: () => {
          setFilters((p) => ({ ...p, roomCount: undefined }));
          setAppliedFilters((p) => ({ ...p, roomCount: undefined, page: 1 }));
        },
      });
    }
    if (appliedFilters.searchTerm) {
      chips.push({
        label: `"${appliedFilters.searchTerm}"`,
        onRemove: () => {
          setSearchTerm('');
          setFilters((p) => ({ ...p, searchTerm: undefined }));
          setAppliedFilters((p) => ({ ...p, searchTerm: undefined, page: 1 }));
        },
      });
    }
    return chips;
  }, [appliedFilters]);

  return (
    <div className="space-y-6">
      {/* Compact Catalog Heading Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DDD7CA]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171F1C]">
            Gayrimenkul İlanları
          </h1>
          <p className="text-sm text-[#48544F] mt-1">
            Satılık ve kiralık konut, iş yeri ve arsa portföylerini teknik kriterlerle daraltın.
          </p>
        </div>

        {/* Quick Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { label: 'Tümü', active: !appliedFilters.type && !appliedFilters.category, onClick: handleClearFilters },
            {
              label: 'Satılık',
              active: appliedFilters.type === ListingType.ForSale,
              onClick: () => {
                setFilters((p) => ({ ...p, type: ListingType.ForSale, page: 1 }));
                setAppliedFilters((p) => ({ ...p, type: ListingType.ForSale, page: 1 }));
              },
            },
            {
              label: 'Kiralık',
              active: appliedFilters.type === ListingType.ForRent,
              onClick: () => {
                setFilters((p) => ({ ...p, type: ListingType.ForRent, page: 1 }));
                setAppliedFilters((p) => ({ ...p, type: ListingType.ForRent, page: 1 }));
              },
            },
            {
              label: 'Konut',
              active: appliedFilters.category === ListingCategory.Residential,
              onClick: () => {
                setFilters((p) => ({ ...p, category: ListingCategory.Residential, page: 1 }));
                setAppliedFilters((p) => ({ ...p, category: ListingCategory.Residential, page: 1 }));
              },
            },
            {
              label: 'İş Yeri',
              active: appliedFilters.category === ListingCategory.Commercial,
              onClick: () => {
                setFilters((p) => ({ ...p, category: ListingCategory.Commercial, page: 1 }));
                setAppliedFilters((p) => ({ ...p, category: ListingCategory.Commercial, page: 1 }));
              },
            },
            {
              label: 'Arsa',
              active: appliedFilters.category === ListingCategory.Land,
              onClick: () => {
                setFilters((p) => ({ ...p, category: ListingCategory.Land, page: 1 }));
                setAppliedFilters((p) => ({ ...p, category: ListingCategory.Land, page: 1 }));
              },
            },
          ].map((pill) => (
            <button
              key={pill.label}
              type="button"
              onClick={pill.onClick}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                pill.active
                  ? 'bg-[#152520] text-[#F5F3EE] border-[#152520]'
                  : 'bg-[#FCFBF8] text-[#48544F] border-[#DDD7CA] hover:bg-[#ECE8DF] hover:text-[#171F1C]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Filter Rail */}
        <aside className="w-full lg:w-[300px] shrink-0 lg:sticky lg:top-20">
          <SearchFilters
            filters={filters}
            searchTerm={searchTerm}
            onSearchTermChange={setSearchTerm}
            onFilterChange={handleFilterChange}
            onSearch={handleSearch}
            onClearFilters={handleClearFilters}
            onSortChange={handleSortChange}
          />
        </aside>

        {/* Results Column */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FCFBF8] px-4 py-3 rounded-xl border border-[#DDD7CA]">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-[#48544F]">
                Toplam{' '}
                <span className="font-mono-tabular font-bold text-[#152520]">
                  {pagination?.totalCount ?? listings.length}
                </span>{' '}
                ilan listeleniyor
              </p>

              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pl-2 border-l border-[#DDD7CA]">
                  {activeChips.map((chip) => (
                    <span
                      key={chip.label}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#E3F1EB] text-[#124B38] text-xs font-semibold"
                    >
                      <span>{chip.label}</span>
                      <button
                        type="button"
                        onClick={chip.onRemove}
                        className="hover:text-[#C24D2C] cursor-pointer"
                        aria-label={`${chip.label} filtresini kaldır`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#5C6762]">Görünüm</span>
              <div className="flex bg-[#ECE8DF] p-0.5 rounded-lg border border-[#DDD7CA]">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#FCFBF8] text-[#152520] shadow-xs'
                      : 'text-[#5C6762] hover:text-[#171F1C]'
                  }`}
                  title="Izgara Görünümü"
                  aria-label="Izgara Görünümü"
                >
                  <LayoutGridIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-[#FCFBF8] text-[#152520] shadow-xs'
                      : 'text-[#5C6762] hover:text-[#171F1C]'
                  }`}
                  title="Liste Görünümü"
                  aria-label="Liste Görünümü"
                >
                  <ListIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Error Alerts */}
          {error && (
            <div className="bg-[#FCECE7] border border-[#E5B8AA] rounded-xl p-4 flex items-center gap-3 text-[#8E3219]">
              <AlertTriangle className="w-5 h-5 shrink-0 text-[#C24D2C]" />
              <p className="text-sm font-medium">{error}</p>
              <button
                type="button"
                onClick={() => dispatch(clearError())}
                className="ml-auto p-1 hover:text-[#171F1C] cursor-pointer"
                aria-label="Hatayı kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {favoriteError && (
            <div className="bg-[#FBF3E0] border border-[#E3CE9E] rounded-xl p-4 flex items-center gap-3 text-[#785310]">
              <Heart className="w-5 h-5 shrink-0 text-[#A97617]" />
              <p className="text-sm font-medium">Favori işlemi başarısız: {favoriteError}</p>
              <button
                type="button"
                onClick={() => dispatch(clearFavoriteError())}
                className="ml-auto p-1 hover:text-[#171F1C] cursor-pointer"
                aria-label="Uyarıyı kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Results Grid / Empty Plate */}
          <div className="relative min-h-[460px]">
            {isLoading && (
              <div className="absolute inset-x-0 top-14 z-10 flex justify-center pointer-events-none">
                <div className="bg-[#152520] text-[#F5F3EE] px-4 py-2 rounded-full shadow-lg border border-[#263C34] flex items-center gap-2.5 text-xs font-medium">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-[#5FD0A5]/30 border-t-[#5FD0A5] animate-spin" />
                  <span>İlanlar güncelleniyor...</span>
                </div>
              </div>
            )}

            <div
              className={`transition-opacity duration-200 ${
                isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'
              }`}
            >
              {listings.length === 0 && !isLoading ? (
                <EmptyState onClearFilters={handleClearFilters} />
              ) : (
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
                      : 'flex flex-col gap-4'
                  }
                >
                  {listings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      viewMode={viewMode}
                      isFavorited={favoriteIdSet.has(listing.id)}
                      isToggling={isToggling}
                      onFavoriteToggle={handleFavoriteToggle}
                      onViewDetails={handleViewDetails}
                      currentUserId={currentUser?.id}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {!isLoading && listings.length > 0 && (
            <div className="pt-4 border-t border-[#DDD7CA]">
              <Pagination
                pagination={pagination}
                currentPage={appliedFilters.page || 1}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
