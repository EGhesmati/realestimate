'use client';

import { PaginationDto } from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import {
  Pagination as ShadcnPagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/body/components/ui/pagination';

interface PaginationProps {
  pagination: PaginationDto | null;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ pagination, currentPage, onPageChange }: PaginationProps) {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  const { totalPages, hasPrevious, hasNext } = pagination;

  return (
    <div className="flex flex-col items-center gap-3 mt-10 pb-6">
      <p className="font-mono-tabular text-xs font-medium text-[#5C6762]">
        Sayfa {currentPage} / {totalPages}
      </p>

      <ShadcnPagination>
        <PaginationContent className="bg-[#FCFBF8] p-1 rounded-xl border border-[#DDD7CA]">
          <PaginationItem>
            <PaginationPrevious
              onClick={() => hasPrevious && onPageChange(currentPage - 1)}
              disabled={!hasPrevious}
              className={`h-9 rounded-lg cursor-pointer ${
                !hasPrevious ? 'pointer-events-none opacity-30' : 'hover:bg-[#ECE8DF]'
              }`}
            />
          </PaginationItem>

          {(() => {
            const pages = [];
            const maxVisible = 3;
            let start = Math.max(1, currentPage - 1);
            let end = Math.min(totalPages, start + maxVisible - 1);

            if (end - start < maxVisible - 1) {
              start = Math.max(1, end - maxVisible + 1);
            }

            if (start > 1) {
              pages.push(
                <PaginationItem key={1}>
                  <PaginationLink
                    onClick={() => onPageChange(1)}
                    className="h-9 w-9 rounded-lg cursor-pointer hover:bg-[#ECE8DF] font-mono-tabular text-xs font-semibold"
                  >
                    1
                  </PaginationLink>
                </PaginationItem>
              );
              if (start > 2) {
                pages.push(
                  <PaginationItem key="start-dots">
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }
            }

            for (let page = start; page <= end; page++) {
              pages.push(
                <PaginationItem key={page}>
                  <PaginationLink
                    onClick={() => onPageChange(page)}
                    isActive={page === currentPage}
                    className={`h-9 w-9 rounded-lg cursor-pointer font-mono-tabular text-xs font-semibold ${
                      page === currentPage
                        ? 'bg-[#152520] text-[#F5F3EE]'
                        : 'hover:bg-[#ECE8DF] text-[#171F1C]'
                    }`}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              );
            }

            if (end < totalPages) {
              if (end < totalPages - 1) {
                pages.push(
                  <PaginationItem key="end-dots">
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }
              pages.push(
                <PaginationItem key={totalPages}>
                  <PaginationLink
                    onClick={() => onPageChange(totalPages)}
                    className="h-9 w-9 rounded-lg cursor-pointer hover:bg-[#ECE8DF] font-mono-tabular text-xs font-semibold"
                  >
                    {totalPages}
                  </PaginationLink>
                </PaginationItem>
              );
            }

            return pages;
          })()}

          <PaginationItem>
            <PaginationNext
              onClick={() => hasNext && onPageChange(currentPage + 1)}
              disabled={!hasNext}
              className={`h-9 rounded-lg cursor-pointer ${
                !hasNext ? 'pointer-events-none opacity-30' : 'hover:bg-[#ECE8DF]'
              }`}
            />
          </PaginationItem>
        </PaginationContent>
      </ShadcnPagination>
    </div>
  );
}
