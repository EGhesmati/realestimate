import {
  SlidersHorizontal,
  Hash,
  Search,
  Home,
  Building2,
  Map,
  RotateCcw,
} from 'lucide-react';
import {
  ListingSearchDto,
  ListingCategory,
  ListingType,
  ListingSortBy,
  HeatingType,
  BuildingStatus,
  UsageStatus,
  DeedStatus,
  ListingOwnerType,
} from '@/body/redux/slices/listing/DTOs/ListingDTOs';

interface SearchFiltersProps {
  filters: ListingSearchDto;
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  onFilterChange: (key: keyof ListingSearchDto, value: any) => void;
  onSearch: () => void;
  onClearFilters: () => void;
  onSortChange: (sortBy: ListingSortBy) => void;
}

const cities = [
  'İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bursa', 'Adana',
  'Konya', 'Gaziantep', 'Mersin', 'Kayseri', 'Trabzon', 'Samsun',
];

const roomOptions = ['1+0', '1+1', '2+1', '3+1', '4+1', '5+1', '5+2', '6+'];

const inputBase =
  'w-full px-3 py-2 bg-[#F5F3EE] border border-[#DDD7CA] rounded-lg text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors';

const selectBase =
  'w-full px-3 py-2 bg-[#F5F3EE] border border-[#DDD7CA] rounded-lg text-sm text-[#171F1C] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors cursor-pointer';

const labelBase = 'block text-xs font-semibold text-[#48544F] mb-1.5';

export default function SearchFilters({
  filters,
  searchTerm,
  onSearchTermChange,
  onFilterChange,
  onSearch,
  onClearFilters,
  onSortChange,
}: SearchFiltersProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onSearch();
    }
  };

  const isIdSearchActive = !!filters.listingNumber;

  return (
    <div className="bg-[#FCFBF8] rounded-2xl border border-[#DDD7CA] shadow-[0_8px_24px_rgba(21,37,32,0.05)] overflow-hidden flex flex-col lg:max-h-[calc(100vh-112px)]">
      {/* Dark Pine Filter Header */}
      <div className="bg-[#152520] px-4 py-3.5 text-[#F5F3EE] shrink-0 flex items-center justify-between border-b border-[#263C34]">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="w-4 h-4 text-[#5FD0A5]" />
          <h2 className="font-display text-sm font-semibold tracking-tight">
            Filtreleme Paneli
          </h2>
        </div>
        {isIdSearchActive && (
          <span className="font-mono-tabular text-[10px] font-semibold px-2 py-0.5 rounded bg-[#A97617] text-[#FCFBF8]">
            NO AKTİF
          </span>
        )}
      </div>

      {/* Scrollable Criteria Body */}
      <div
        className="p-4 space-y-5 overflow-y-auto overscroll-contain"
        style={{ scrollbarWidth: 'thin' }}
      >
        {/* Listing Number Direct Lookup */}
        <div className="p-3 bg-[#E3F1EB]/60 border border-[#BDDCCB] rounded-xl space-y-1.5">
          <label
            htmlFor="filter-listing-number"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#124B38]"
          >
            <Hash className="w-3.5 h-3.5 text-[#1B6B50]" />
            <span>İlan No ile Doğrudan Ara</span>
          </label>
          <input
            id="filter-listing-number"
            type="text"
            value={filters.listingNumber || ''}
            onChange={(e) => onFilterChange('listingNumber', e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Örn: 123456789"
            className="w-full px-3 py-2 bg-[#FCFBF8] border border-[#B0D4C2] rounded-lg font-mono-tabular text-sm font-medium text-[#152520] placeholder:text-[#739184] focus:border-[#1B6B50] focus:outline-none transition-colors"
          />
          <p className="text-[11px] text-[#356351]">
            İlan numarası girildiğinde diğer kriterler devre dışı kalır.
          </p>
        </div>

        <div
          className={`space-y-4 transition-opacity duration-200 ${
            isIdSearchActive ? 'opacity-40 pointer-events-none select-none' : 'opacity-100'
          }`}
        >
          {/* Keyword Search */}
          <div>
            <label htmlFor="filter-keyword" className={labelBase}>
              Anahtar Kelime
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7570] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="filter-keyword"
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchTermChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Başlık veya açıklama ara..."
                className={`${inputBase} pl-9`}
              />
            </div>
          </div>

          <hr className="border-[#E6E0D4]" />

          {/* Listing Type Segmented Toggle */}
          <div>
            <span className={labelBase}>İlan Tipi</span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#ECE8DF] rounded-xl border border-[#DDD7CA]">
              <button
                type="button"
                onClick={() =>
                  onFilterChange(
                    'type',
                    filters.type === ListingType.ForSale ? undefined : ListingType.ForSale
                  )
                }
                className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filters.type === ListingType.ForSale
                    ? 'bg-[#152520] text-[#F5F3EE]'
                    : 'text-[#48544F] hover:text-[#171F1C]'
                }`}
              >
                Satılık
              </button>
              <button
                type="button"
                onClick={() =>
                  onFilterChange(
                    'type',
                    filters.type === ListingType.ForRent ? undefined : ListingType.ForRent
                  )
                }
                className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filters.type === ListingType.ForRent
                    ? 'bg-[#1B6B50] text-[#F5F3EE]'
                    : 'text-[#48544F] hover:text-[#171F1C]'
                }`}
              >
                Kiralık
              </button>
            </div>
          </div>

          {/* Categories */}
          <div>
            <span className={labelBase}>Kategori</span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: ListingCategory.Residential, name: 'Konut', icon: Home },
                { id: ListingCategory.Commercial, name: 'İş Yeri', icon: Building2 },
                { id: ListingCategory.Land, name: 'Arsa', icon: Map },
              ].map((cat) => {
                const active = filters.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      onFilterChange('category', active ? undefined : cat.id)
                    }
                    className={`flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1B6B50] bg-[#E3F1EB] text-[#124B38]'
                        : 'border-[#DDD7CA] bg-[#F5F3EE] text-[#48544F] hover:bg-[#ECE8DF]'
                    }`}
                  >
                    <cat.icon className="w-4 h-4" />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* City */}
          <div>
            <label htmlFor="filter-city" className={labelBase}>
              İl
            </label>
            <div className="relative">
              <select
                id="filter-city"
                value={filters.city || ''}
                onChange={(e) => onFilterChange('city', e.target.value || undefined)}
                className={selectBase}
              >
                <option value="">Tüm İller</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Property Type */}
          <div>
            <label htmlFor="filter-property-type" className={labelBase}>
              Emlak Tipi
            </label>
            <div className="relative">
              <select
                id="filter-property-type"
                value={filters.propertyType || ''}
                onChange={(e) =>
                  onFilterChange('propertyType', e.target.value ? parseInt(e.target.value) : undefined)
                }
                className={selectBase}
              >
                <option value="">Tümü</option>
                <option value={1}>Daire</option>
                <option value={2}>Rezidans</option>
                <option value={3}>Villa</option>
                <option value={4}>Çiftlik Evi</option>
                <option value={5}>Köşk / Konak</option>
                <option value={6}>Yalı</option>
                <option value={7}>Yazlık</option>
                <option value={8}>Kooperatif</option>
                <option value={9}>Prefabrik</option>
                <option value={10}>Müstakil Ev</option>
              </select>
            </div>
          </div>

          {/* Price Range */}
          <div>
            <span className={labelBase}>Fiyat Aralığı (₺)</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={filters.minPrice || ''}
                onChange={(e) =>
                  onFilterChange('minPrice', e.target.value ? parseInt(e.target.value) : undefined)
                }
                placeholder="Min ₺"
                className={`${inputBase} font-mono-tabular text-xs`}
              />
              <input
                type="number"
                value={filters.maxPrice || ''}
                onChange={(e) =>
                  onFilterChange('maxPrice', e.target.value ? parseInt(e.target.value) : undefined)
                }
                placeholder="Max ₺"
                className={`${inputBase} font-mono-tabular text-xs`}
              />
            </div>
          </div>

          <hr className="border-[#E6E0D4]" />

          {/* Net Square Meters */}
          <div>
            <span className={labelBase}>Metrekare (Net m²)</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={filters.minSquareMeters || ''}
                onChange={(e) =>
                  onFilterChange(
                    'minSquareMeters',
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                placeholder="Min m²"
                className={`${inputBase} font-mono-tabular text-xs`}
              />
              <input
                type="number"
                value={filters.maxSquareMeters || ''}
                onChange={(e) =>
                  onFilterChange(
                    'maxSquareMeters',
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                placeholder="Max m²"
                className={`${inputBase} font-mono-tabular text-xs`}
              />
            </div>
          </div>

          {/* Room Count */}
          <div>
            <label htmlFor="filter-rooms" className={labelBase}>
              Oda Sayısı
            </label>
            <div className="relative">
              <select
                id="filter-rooms"
                value={filters.roomCount || ''}
                onChange={(e) => onFilterChange('roomCount', e.target.value || undefined)}
                className={`${selectBase} font-mono-tabular`}
              >
                <option value="">Tümü</option>
                {roomOptions.map((room) => (
                  <option key={room} value={room}>
                    {room}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Building Age */}
          <div>
            <span className={labelBase}>Bina Yaşı</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={filters.minBuildingAge || ''}
                onChange={(e) =>
                  onFilterChange(
                    'minBuildingAge',
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                placeholder="Min"
                className={`${inputBase} font-mono-tabular text-xs`}
              />
              <input
                type="number"
                value={filters.maxBuildingAge || ''}
                onChange={(e) =>
                  onFilterChange(
                    'maxBuildingAge',
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                placeholder="Max"
                className={`${inputBase} font-mono-tabular text-xs`}
              />
            </div>
          </div>

          {/* Floor Number */}
          <div>
            <span className={labelBase}>Bulunduğu Kat</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={filters.minFloor || ''}
                onChange={(e) =>
                  onFilterChange('minFloor', e.target.value ? parseInt(e.target.value) : undefined)
                }
                placeholder="Min"
                className={`${inputBase} font-mono-tabular text-xs`}
              />
              <input
                type="number"
                value={filters.maxFloor || ''}
                onChange={(e) =>
                  onFilterChange('maxFloor', e.target.value ? parseInt(e.target.value) : undefined)
                }
                placeholder="Max"
                className={`${inputBase} font-mono-tabular text-xs`}
              />
            </div>
          </div>

          {/* Technical Selectors */}
          {[
            {
              id: 'filter-heating',
              label: 'Isıtma Tipi',
              value: filters.heatingType || '',
              key: 'heatingType' as const,
              options: [
                { value: HeatingType.NaturalGas, label: 'Doğalgaz' },
                { value: HeatingType.Central, label: 'Merkezi' },
                { value: HeatingType.AirConditioning, label: 'Klima' },
                { value: HeatingType.FloorHeating, label: 'Yerden Isıtma' },
                { value: HeatingType.Coal, label: 'Soba' },
                { value: HeatingType.None, label: 'Yok' },
              ],
            },
            {
              id: 'filter-building-status',
              label: 'Bina Durumu',
              value: filters.buildingStatus || '',
              key: 'buildingStatus' as const,
              options: [
                { value: BuildingStatus.Zero, label: 'Sıfır' },
                { value: BuildingStatus.SecondHand, label: 'İkinci El' },
                { value: BuildingStatus.UnderConstruction, label: 'İnşaat Halinde' },
                { value: BuildingStatus.Renovated, label: 'Yenilenmiş' },
              ],
            },
            {
              id: 'filter-usage',
              label: 'Kullanım Durumu',
              value: filters.usageStatus || '',
              key: 'usageStatus' as const,
              options: [
                { value: UsageStatus.Empty, label: 'Boş' },
                { value: UsageStatus.TenantOccupied, label: 'Kiracılı' },
                { value: UsageStatus.OwnerOccupied, label: 'Mülk Sahibi Oturuyor' },
              ],
            },
            {
              id: 'filter-deed',
              label: 'Tapu Durumu',
              value: filters.deedStatus || '',
              key: 'deedStatus' as const,
              options: [
                { value: DeedStatus.Title, label: 'Kat Mülkiyeti' },
                { value: DeedStatus.SharedTitle, label: 'Hisseli Tapu' },
                { value: DeedStatus.Cooperative, label: 'Kooperatif' },
                { value: DeedStatus.Construction, label: 'Kat İrtifakı' },
                { value: DeedStatus.Other, label: 'Diğer' },
              ],
            },
            {
              id: 'filter-owner',
              label: 'Kimden',
              value: filters.ownerType || '',
              key: 'ownerType' as const,
              options: [
                { value: ListingOwnerType.Owner, label: 'Sahibinden' },
                { value: ListingOwnerType.RealEstateAgent, label: 'Emlak Ofisinden' },
                { value: ListingOwnerType.Builder, label: 'İnşaat Firmasından' },
              ],
            },
          ].map((field) => (
            <div key={field.id}>
              <label htmlFor={field.id} className={labelBase}>
                {field.label}
              </label>
              <div className="relative">
                <select
                  id={field.id}
                  value={field.value}
                  onChange={(e) =>
                    onFilterChange(
                      field.key,
                      e.target.value ? parseInt(e.target.value) : undefined
                    )
                  }
                  className={selectBase}
                >
                  <option value="">Tümü</option>
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}

          {/* Sort */}
          <div>
            <label htmlFor="filter-sort" className={labelBase}>
              Sıralama
            </label>
            <div className="relative">
              <select
                id="filter-sort"
                value={filters.sortBy || ListingSortBy.Newest}
                onChange={(e) => onSortChange(parseInt(e.target.value))}
                className={selectBase}
              >
                <option value={ListingSortBy.Newest}>En Yeni</option>
                <option value={ListingSortBy.Oldest}>En Eski</option>
                <option value={ListingSortBy.PriceAsc}>Fiyat (Artan)</option>
                <option value={ListingSortBy.PriceDesc}>Fiyat (Azalan)</option>
                <option value={ListingSortBy.MostViewed}>En Çok Görüntülenen</option>
                <option value={ListingSortBy.MostFavorited}>En Çok Favorilenen</option>
              </select>
            </div>
          </div>

          {/* Checkboxes */}
          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={!!filters.isSuitableForCredit}
                onChange={(e) =>
                  onFilterChange('isSuitableForCredit', e.target.checked || undefined)
                }
                className="w-4 h-4 rounded border-[#C4BCAC] accent-[#1B6B50]"
              />
              <span className="text-sm font-medium text-[#171F1C]">Krediye Uygun</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={!!filters.isSuitableForTrade}
                onChange={(e) =>
                  onFilterChange('isSuitableForTrade', e.target.checked || undefined)
                }
                className="w-4 h-4 rounded border-[#C4BCAC] accent-[#1B6B50]"
              />
              <span className="text-sm font-medium text-[#171F1C]">Takasa Uygun</span>
            </label>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 bg-[#ECE8DF]/70 border-t border-[#DDD7CA] shrink-0 space-y-2">
        <button
          type="button"
          onClick={onSearch}
          className="w-full py-2.5 px-4 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>{isIdSearchActive ? 'İlan Numarasıyla Bul' : 'İlanları Filtrele'}</span>
        </button>

        <button
          type="button"
          onClick={onClearFilters}
          className="w-full py-2 px-3 text-xs font-semibold text-[#5C6762] hover:text-[#C24D2C] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Filtreleri Sıfırla</span>
        </button>
      </div>
    </div>
  );
}
