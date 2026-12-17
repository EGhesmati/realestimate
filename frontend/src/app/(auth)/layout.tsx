import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, MessageSquare, SlidersHorizontal } from "lucide-react";

export const metadata: Metadata = {
  title: "Hesap İşlemleri | RealEstimate",
  description: "RealEstimate platformuna giriş yapın veya yeni hesap oluşturun.",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#171F1C] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Survey Shell */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 bg-[#152520] text-[#F5F3EE] survey-contours-dark flex-col justify-between p-10 xl:p-12 border-r border-[#263C34] relative">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-[#1B6B50] border border-[#2C8A69]/60 flex items-center justify-center">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
                className="text-[#F5F3EE]"
                aria-hidden="true"
              >
                <path d="M3 20V8l9-5 9 5v12" />
                <path d="M9 20v-7h6v7" />
                <path d="M3 20h18" />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-bold text-[#F5F3EE]">
                RealEstimate
              </span>
              <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#8FB0A2] mt-0.5">
                TR · GAYRİMENKUL
              </span>
            </div>
          </Link>
        </div>

        <div className="space-y-8 my-auto py-8">
          <div className="space-y-3">
            <h1 className="font-display text-3xl xl:text-4xl font-bold tracking-tight text-[#F5F3EE] leading-[1.15]">
              Doğrulanmış ilanlar, şeffaf gayrimenkul yönetimi.
            </h1>
            <p className="text-sm xl:text-base text-[#A4B8AF] leading-relaxed max-w-md">
              İlan yayınlayın, favorilerinize özel notlar ekleyin ve ilgilendiğiniz
              portföylerin sahipleriyle tek panelden güvenle mesajlaşın.
            </p>
          </div>

          <div className="space-y-3.5 pt-2 border-t border-[#263C34]">
            {[
              {
                icon: ShieldCheck,
                title: 'Telefon Doğrulamalı İlanlar',
                desc: 'İlan oluşturma öncesi doğrulama ve kural tabanlı moderasyon kontrolü.',
              },
              {
                icon: SlidersHorizontal,
                title: 'Hassas Gizlilik Ayarları',
                desc: 'Telefon ve e-posta görünürlüğünü hesap ayarlarınızdan anlık yönetin.',
              },
              {
                icon: MessageSquare,
                title: 'İlana Özel Mesajlaşma',
                desc: 'Her ilan için ayrı konuşma akışı ve okunma takibi.',
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#1E332C] border border-[#2C463D] flex items-center justify-center shrink-0 mt-0.5">
                  <item.icon className="w-4 h-4 text-[#5FD0A5]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F5F3EE]">{item.title}</p>
                  <p className="text-xs text-[#9AB0A6] leading-relaxed mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#88A095] pt-4 border-t border-[#263C34] font-mono-tabular">
          <span>© {new Date().getFullYear()} RealEstimate</span>
          <span>TR-34 · İSTANBUL</span>
        </div>
      </aside>

      {/* Right Work Surface */}
      <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
        <div className="flex items-center justify-between max-w-md w-full mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#48544F] hover:text-[#171F1C] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>İlanlara Dön</span>
          </Link>
          <span className="lg:hidden font-display font-bold text-[#152520]">
            RealEstimate
          </span>
        </div>

        <div className="w-full max-w-md mx-auto my-8">
          <div className="bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl p-6 sm:p-8 shadow-[0_12px_32px_rgba(21,37,32,0.06)]">
            {children}
          </div>
        </div>

        <div className="max-w-md w-full mx-auto flex items-center justify-between text-xs text-[#5C6762]">
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-[#171F1C] transition-colors">
              Hakkımızda
            </Link>
            <Link href="/contact" className="hover:text-[#171F1C] transition-colors">
              Destek
            </Link>
          </div>
          <span className="font-mono-tabular">RealEstimate</span>
        </div>
      </div>
    </div>
  );
}
