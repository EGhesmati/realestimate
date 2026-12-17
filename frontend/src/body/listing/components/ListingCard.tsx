'use client';

import { Heart, Eye, MapPin, Building2, ArrowUpRight } from 'lucide-react';
import {
  ListingListDto,
  ListingType,
} from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import { formatPrice } from './formatPrice';

interface ListingCardProps {
  listing: ListingListDto;
  isFavorited: boolean;
  isToggling: boolean;
  onFavoriteToggle: (listingId: number) => void;
  onViewDetails: (listingId: number) => void;
  viewMode?: 'grid' | 'list';
  currentUserId?: string;
}

export default function ListingCard({
  listing,
  isFavorited,
  isToggling,
  onFavoriteToggle,
  onViewDetails,
  viewMode = 'grid',
  currentUserId,
}: ListingCardProps) {
  const isList = viewMode === 'list';
  const isOwnListing = !!(currentUserId && listing.ownerId && currentUserId === listing.ownerId);

  return (
    <article
      className={`bg-[#FCFBF8] rounded-2xl overflow-hidden border border-[#DDD7CA] hover:border-[#1B6B50] shadow-[0_2px_10px_rgba(21,37,32,0.04)] hover:shadow-[0_12px_28px_rgba(21,37,32,0.10)] transition-all duration-200 group flex ${
        isList ? 'flex-row h-40 sm:h-44' : 'flex-col h-full'
      }`}
    >
      {/* Image Frame */}
      <div
        className={`relative overflow-hidden cursor-pointer shrink-0 bg-[#ECE8DF] ${
          isList ? 'w-40 sm:w-60 h-full' : 'aspect-[4/3]'
        }`}
        onClick={() => onViewDetails(listing.id)}
      >
        {listing.coverImageUrl ? (
          <img
            src={listing.coverImageUrl}
            alt={listing.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#ECE8DF] survey-contours-light text-[#6B7570]">
            <Building2 className="w-8 h-8" />
          </div>
        )}

        {/* Listing Type Badge */}
        <div className="absolute top-2.5 left-2.5">
          <span
            className={`px-2.5 py-1 rounded-md font-mono-tabular text-[10px] font-semibold tracking-wider text-[#F5F3EE] ${
              listing.type === ListingType.ForSale ? 'bg-[#152520]' : 'bg-[#1B6B50]'
            }`}
          >
            {listing.type === ListingType.ForSale ? 'SATILIK' : 'KİRALIK'}
          </span>
        </div>

        {/* Favorite Button */}
        {!isOwnListing && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFavoriteToggle(listing.id);
            }}
            disabled={isToggling}
            aria-label={isFavorited ? 'Favorilerden çıkar' : 'Favorilere ekle'}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
              isFavorited
                ? 'bg-[#C24D2C] border-[#C24D2C] text-white'
                : 'bg-[#FCFBF8]/95 border-[#DDD7CA] text-[#48544F] hover:text-[#C24D2C]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Metric Coordinate Overlay */}
        {!isList && (
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between px-2.5 py-1 rounded-lg bg-[#152520]/85 text-[#F5F3EE] font-mono-tabular text-[11px]">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3 h-3 text-[#8FB0A2]" />
                {listing.viewCount}
              </span>
              <span className="inline-flex items-center gap-1">
                <Heart className="w-3 h-3 text-[#8FB0A2]" />
                {listing.favoriteCount}
              </span>
            </div>
            <span className="text-[#C7D7CF]">#{listing.listingNumber}</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className={`p-3.5 flex flex-col flex-1 justify-between min-w-0 ${isList ? 'sm:p-5' : ''}`}>
        <div className="min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={() => onViewDetails(listing.id)}
              className={`font-display font-semibold text-[#171F1C] line-clamp-1 group-hover:text-[#1B6B50] transition-colors cursor-pointer ${
                isList ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
              }`}
              title={listing.title}
            >
              {listing.title}
            </h3>
            {isList && (
              <span className="font-mono-tabular text-xs text-[#5C6762] shrink-0 hidden sm:inline">
                #{listing.listingNumber}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#5C6762]">
            <MapPin className="w-3.5 h-3.5 text-[#1B6B50] shrink-0" />
            <span className="truncate">
              {listing.district}, {listing.city}
            </span>
          </div>

          {/* Cadastral Tabular Spec Strip */}
          <div className="flex items-center gap-4 py-2 border-y border-[#E6E0D4] overflow-x-auto">
            {listing.roomCount && (
              <div className="flex flex-col">
                <span className="text-[10px] font-medium text-[#5C6762]">Oda</span>
                <span className="font-mono-tabular text-xs font-semibold text-[#171F1C]">
                  {listing.roomCount}
                </span>
              </div>
            )}
            {listing.netSquareMeters && (
              <div className="flex flex-col">
                <span className="text-[10px] font-medium text-[#5C6762]">Net m²</span>
                <span className="font-mono-tabular text-xs font-semibold text-[#171F1C]">
                  {listing.netSquareMeters}
                </span>
              </div>
            )}
            {listing.floorNumber !== undefined && (
              <div className="flex flex-col">
                <span className="text-[10px] font-medium text-[#5C6762]">Kat</span>
                <span className="font-mono-tabular text-xs font-semibold text-[#171F1C]">
                  {listing.floorNumber}
                </span>
              </div>
            )}
            {isList && (
              <div className="hidden sm:flex flex-col">
                <span className="text-[10px] font-medium text-[#5C6762]">Görüntülenme</span>
                <span className="font-mono-tabular text-xs font-semibold text-[#171F1C]">
                  {listing.viewCount}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Price + Action */}
        <div className="pt-2.5 flex items-center justify-between gap-2">
          <span
            className={`font-mono-tabular font-bold text-[#152520] ${
              isList ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
            }`}
          >
            {formatPrice(listing.price, listing.type, listing.currency)}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(listing.id);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <span>İncele</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
