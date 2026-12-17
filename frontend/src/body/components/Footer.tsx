'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#152520] text-[#D0DDD7] border-t border-[#263C34] survey-contours-dark">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#263C34]">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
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
                  TR · GAYRİMENKUL PLATFORMU
                </span>
              </div>
            </Link>
            <p className="text-sm text-[#A4B8AF] leading-relaxed max-w-sm">
              Satılık ve kiralık konut, iş yeri ve arsa ilanlarını doğrulanmış hesaplar,
              detaylı teknik veriler ve doğrudan mesajlaşma altyapısıyla bir araya getirir.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-[#F5F3EE] mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { name: 'Ana Sayfa', href: '/' },
                { name: 'Tüm İlanlar', href: '/listing' },
                { name: 'Hakkımızda', href: '/about' },
                { name: 'İletişim', href: '/contact' },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-[#A4B8AF] hover:text-[#F5F3EE] transition-colors group"
                  >
                    <span>{item.name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-y-0.5 group-hover:opacity-100 transition-all text-[#5FD0A5]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-[#F5F3EE] mb-4">
              İletişim Bilgileri
            </h3>
            <ul className="space-y-3 text-sm text-[#A4B8AF]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#5FD0A5] shrink-0 mt-0.5" />
                <span>Levent Mah. Büyükdere Cad. No: 123 Beşiktaş, İstanbul</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#5FD0A5] shrink-0" />
                <span className="font-mono-tabular">+90 212 555 1234</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#5FD0A5] shrink-0" />
                <span>info@realestimate.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-[#F5F3EE] mb-4">
              İlan Bülteni
            </h3>
            <p className="text-sm text-[#A4B8AF] mb-3.5">
              Yeni yayınlanan ilanlar ve piyasa duyuruları için e-posta listemize katılın.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 px-3.5 py-3 rounded-lg bg-[#1E332C] border border-[#2E5948] text-sm text-[#8FE0BE]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Kaydınız alındı. Teşekkür ederiz.</span>
              </div>
            ) : (
              <form className="flex gap-2" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-posta adresiniz"
                  className="flex-1 min-w-0 bg-[#1E332C] border border-[#2C463D] rounded-lg px-3.5 py-2.5 text-sm text-[#F5F3EE] placeholder:text-[#7E968B] focus:outline-none focus:border-[#4BA582]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2.5 bg-[#1B6B50] hover:bg-[#228060] text-[#F5F3EE] rounded-lg text-sm font-semibold transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  aria-label="Bültene abone ol"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#88A095]">
          <p className="font-mono-tabular">
            © {currentYear} RealEstimate · Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-[#F5F3EE] transition-colors">
              Platform İlkeleri
            </Link>
            <Link href="/contact" className="hover:text-[#F5F3EE] transition-colors">
              Destek & İletişim
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
