'use client';

import Link from 'next/link';
import { Compass, RotateCcw, Plus } from 'lucide-react';

interface EmptyStateProps {
  onClearFilters: () => void;
}

export default function EmptyState({ onClearFilters }: EmptyStateProps) {
  return (
    <div className="bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl overflow-hidden survey-contours-light animate-survey-settle">
      <div className="px-6 py-16 sm:py-20 text-center max-w-lg mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-[#152520] text-[#5FD0A5] flex items-center justify-center mx-auto mb-5 border border-[#263C34]">
          <Compass className="w-7 h-7" />
        </div>

        <h3 className="font-display text-2xl font-bold text-[#171F1C] mb-2.5">
          Kriterlere uygun ilan bulunamadı
        </h3>

        <p className="text-sm text-[#48544F] leading-relaxed mb-7">
          Seçili filtrelere uyan veya şu anda yayında olan bir gayrimenkul kaydı bulunmuyor.
          Arama kapsamını genişletebilir veya yeni bir ilan oluşturabilirsiniz.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Filtreleri Temizle</span>
          </button>

          <Link
            href="/panel"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FCFBF8] hover:bg-[#ECE8DF] text-[#171F1C] border border-[#C4BCAC] rounded-xl text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4 text-[#1B6B50]" />
            <span>İlan Yayınla</span>
          </Link>
        </div>
      </div>

      {/* Cadastral Live Status Footer Strip */}
      <div className="px-6 py-3 bg-[#ECE8DF]/75 border-t border-[#DDD7CA] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6762] font-mono-tabular">
        <span>KAYIT DURUMU: 0 AKTİF İLAN</span>
        <span>VERİ KAYNAĞI: CANLI API</span>
      </div>
    </div>
  );
}
