import Link from 'next/link';
import {
  ShieldCheck,
  MessageSquare,
  SlidersHorizontal,
  Lock,
  ArrowRight,
  Compass,
} from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Telefon Doğrulamalı İlanlar',
      code: 'DOĞRULAMA',
      desc: 'İlan yayınlamadan önce telefon doğrulaması zorunludur; yeni kayıtlar tanımlı moderasyon kurallarından geçerek yayına alınır.',
    },
    {
      icon: Lock,
      title: 'Kullanıcı Kontrollü Gizlilik',
      code: 'GİZLİLİK',
      desc: 'İlan sahipleri telefon numarası ve e-posta görünürlüğünü hesap ayarlarından diledikleri zaman açıp kapatabilir.',
    },
    {
      icon: MessageSquare,
      title: 'İlana Özel Mesajlaşma & Teklif',
      code: 'İLETİŞİM',
      desc: 'Alıcı ve satıcılar her ilan için ayrı açılan sohbet başlıkları üzerinden mesajlaşabilir ve fiyat teklifi iletebilir.',
    },
    {
      icon: SlidersHorizontal,
      title: 'Teknik Kriter Bazlı Arama',
      code: 'ARAMA',
      desc: 'İlan numarası, oda düzeni, net metrekare, ısınma tipi, bina yaşı, kullanım ve tapu durumu gibi kriterlerle net sonuçlar.',
    },
  ];

  return (
    <div className="space-y-10 pb-8 animate-survey-settle">
      {/* Dark Survey Pine Architectural Masthead */}
      <section className="bg-[#152520] text-[#F5F3EE] rounded-2xl border border-[#263C34] survey-contours-dark p-8 sm:p-12 lg:p-14">
        <div className="max-w-3xl space-y-5">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-[#F5F3EE]">
            Gayrimenkul aramada netlik, ilan yönetiminde güven.
          </h1>
          <p className="text-base sm:text-lg text-[#B4C6BE] leading-relaxed max-w-2xl">
            RealEstimate; Türkiye genelinde satılık ve kiralık konut, iş yeri ve arsa
            ilanlarını teknik veriler, doğrulanmış satıcı hesapları ve şeffaf iletişim
            araçlarıyla bir araya getiren modern bir gayrimenkul platformudur.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/listing"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B6B50] hover:bg-[#228060] text-[#F5F3EE] rounded-xl text-sm font-semibold transition-colors"
            >
              <span>İlan Kataloğunu İncele</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E332C] hover:bg-[#274138] text-[#DCE8E2] border border-[#2E4A40] rounded-xl text-sm font-semibold transition-colors"
            >
              <span>Ekibimizle İletişime Geç</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Asymmetric Mission & Vision Editorial Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl p-7 sm:p-9 space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#171F1C]">
            Misyonumuz
          </h2>
          <p className="text-[#48544F] leading-relaxed">
            Alıcılar, kiracılar ve mülk sahipleri arasındaki bilgi kirliliğini ortadan
            kaldırmak; teknik detayları eksiksiz sunulan, doğrulanmış ve denetlenen ilan
            kayıtlarıyla karar sürecini sadeleştirmek.
          </p>
          <p className="text-[#48544F] leading-relaxed">
            Her kullanıcı, kişisel iletişim bilgilerinin ne ölçüde paylaşılacağını kendisi
            belirlerken, ilgilendiği ilanları özel notlarla takip edebilir ve tek panel
            üzerinden tüm görüşmelerini yönetebilir.
          </p>
        </div>

        <div className="lg:col-span-5 bg-[#ECE8DF] border border-[#DDD7CA] rounded-2xl p-7 sm:p-9 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#171F1C]">
              Vizyonumuz
            </h2>
            <p className="text-[#48544F] leading-relaxed">
              Bireysel satıcılar, gayrimenkul ofisleri ve yatırımcılar için şeffaf veri
              standartlarına dayanan, güvenilir ve hızlı bir dijital emlak altyapısı
              oluşturmak.
            </p>
          </div>

          <div className="pt-4 border-t border-[#D3CBB9] flex items-center justify-between text-xs text-[#5C6762] font-mono-tabular">
            <span>MERKEZ · BEŞİKTAŞ, İSTANBUL</span>
            <span>TR-81 KAPSAM</span>
          </div>
        </div>
      </section>

      {/* Platform Architecture / Real Capabilities Specification Sheet */}
      <section className="bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl overflow-hidden">
        <div className="px-7 py-6 border-b border-[#DDD7CA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#171F1C]">
              Platform Altyapısı ve İlkelerimiz
            </h2>
            <p className="text-sm text-[#5C6762] mt-1">
              RealEstimate üzerinde ilan yayınlama, arama ve iletişim süreçlerini güvenceye alan temel yapı taşları.
            </p>
          </div>
          <Compass className="w-6 h-6 text-[#1B6B50] shrink-0 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E6E0D4]">
          <div className="divide-y divide-[#E6E0D4]">
            {pillars.slice(0, 2).map((item) => (
              <div key={item.title} className="p-7 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#E3F1EB] text-[#124B38] flex items-center justify-center">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#5C6762]">
                    {item.code}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#171F1C]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#48544F] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="divide-y divide-[#E6E0D4]">
            {pillars.slice(2, 4).map((item) => (
              <div key={item.title} className="p-7 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#E3F1EB] text-[#124B38] flex items-center justify-center">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#5C6762]">
                    {item.code}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#171F1C]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#48544F] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
