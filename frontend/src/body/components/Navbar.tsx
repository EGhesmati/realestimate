'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  LogOut,
  Menu,
  X,
  Shield,
  LayoutDashboard,
  Plus,
} from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/body/redux/hooks';
import { selectIsAuthenticated, selectUser, logoutAsync } from '@/body/redux/slices/auth/AuthSlice';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await dispatch(logoutAsync()).unwrap();
      router.push('/login');
    } catch {
      router.push('/login');
    }
  };

  const categories = [
    { name: 'Satılık İlanlar', query: '?type=1', tag: 'SATILIK' },
    { name: 'Kiralık İlanlar', query: '?type=2', tag: 'KİRALIK' },
    { name: 'Konut', query: '?category=1', tag: 'KONUT' },
    { name: 'İş Yeri', query: '?category=2', tag: 'TİCARİ' },
    { name: 'Arsa & Arazi', query: '?category=3', tag: 'ARSA' },
  ];

  const isCatalogActive = pathname === '/' || pathname.startsWith('/listing');
  const isAboutActive = pathname === '/about';
  const isContactActive = pathname === '/contact';

  const initials = `${user?.name?.[0] ?? ''}${user?.surname?.[0] ?? ''}`.toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-50 bg-[#152520] text-[#F5F3EE] border-b border-[#263C34]">
      <nav className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-9 h-9 rounded-lg bg-[#1B6B50] border border-[#2C8A69]/60 flex items-center justify-center transition-colors group-hover:bg-[#228060]">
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
            <span className="font-display text-lg font-bold tracking-tight text-[#F5F3EE]">
              RealEstimate
            </span>
            <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#8FB0A2] mt-0.5">
              TR · GAYRİMENKUL
            </span>
          </div>
        </Link>

        {/* Primary Navigation */}
        <div className="hidden md:flex items-center gap-1">
          <div className="relative group">
            <Link
              href="/listing"
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                isCatalogActive
                  ? 'bg-[#1E332C] text-[#F5F3EE]'
                  : 'text-[#C2D2CA] hover:text-[#F5F3EE] hover:bg-[#1E332C]/70'
              }`}
            >
              <span>İlanlar</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#8FB0A2] transition-transform group-hover:rotate-180" />
            </Link>

            <div className="absolute top-full left-0 pt-2 w-56 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
              <div className="bg-[#FCFBF8] text-[#171F1C] border border-[#DDD7CA] rounded-xl shadow-[0_14px_32px_rgba(21,37,32,0.18)] p-1.5">
                {categories.map((cat) => (
                  <Link
                    key={cat.name}
                    href={`/listing${cat.query}`}
                    className="flex items-center justify-between px-3 py-2 text-sm font-medium text-[#171F1C] hover:bg-[#ECE8DF] rounded-lg transition-colors"
                  >
                    <span>{cat.name}</span>
                    <span className="font-mono-tabular text-[10px] text-[#5C6762]">
                      {cat.tag}
                    </span>
                  </Link>
                ))}
                <div className="border-t border-[#DDD7CA] my-1.5 pt-1.5">
                  <Link
                    href="/listing"
                    className="block px-3 py-2 text-sm font-semibold text-[#1B6B50] hover:bg-[#E3F1EB] rounded-lg transition-colors"
                  >
                    Tüm İlanları Gör
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/about"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              isAboutActive
                ? 'bg-[#1E332C] text-[#F5F3EE]'
                : 'text-[#C2D2CA] hover:text-[#F5F3EE] hover:bg-[#1E332C]/70'
            }`}
          >
            Hakkımızda
          </Link>

          <Link
            href="/contact"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              isContactActive
                ? 'bg-[#1E332C] text-[#F5F3EE]'
                : 'text-[#C2D2CA] hover:text-[#F5F3EE] hover:bg-[#1E332C]/70'
            }`}
          >
            İletişim
          </Link>
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              {user?.isAdmin && (
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#243B33] border border-[#325147] text-xs font-semibold text-[#D6E5DE] hover:bg-[#2C473E] hover:text-white transition-colors"
                >
                  <Shield className="w-3.5 h-3.5 text-[#5FD0A5]" />
                  <span>Moderasyon</span>
                </Link>
              )}

              <Link
                href="/panel"
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-lg bg-[#1E332C] border border-[#2C463D] hover:border-[#416B5D] transition-colors"
              >
                <div className="w-7 h-7 rounded-md overflow-hidden bg-[#1B6B50] text-[#F5F3EE] flex items-center justify-center text-xs font-semibold relative shrink-0">
                  {user?.profilePictureUrl ? (
                    <Image
                      src={user.profilePictureUrl}
                      alt={`${user.name} ${user.surname}`}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <span className="hidden sm:inline text-sm font-medium text-[#F5F3EE]">
                  {user?.name || 'Hesabım'}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="p-2 rounded-lg text-[#A4B8AF] hover:text-[#F9B9A6] hover:bg-[#2B2523] transition-colors cursor-pointer"
                title="Çıkış Yap"
                aria-label="Çıkış Yap"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3.5 py-2 text-sm font-medium text-[#D6E5DE] hover:text-white transition-colors"
              >
                Giriş Yap
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1B6B50] hover:bg-[#228060] text-[#F5F3EE] text-sm font-semibold rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Kayıt Ol</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-[#C2D2CA] hover:bg-[#1E332C] hover:text-white transition-colors cursor-pointer"
            aria-label={isMobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#182B25] border-t border-[#263C34] px-4 py-4 space-y-1">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/listing${cat.query}`}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-[#DCE8E2] hover:bg-[#1E332C] rounded-lg"
            >
              <span>{cat.name}</span>
              <span className="font-mono-tabular text-[10px] text-[#8FB0A2]">{cat.tag}</span>
            </Link>
          ))}
          <div className="border-t border-[#263C34] my-2 pt-2 space-y-1">
            <Link
              href="/about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-[#DCE8E2] hover:bg-[#1E332C] rounded-lg"
            >
              Hakkımızda
            </Link>
            <Link
              href="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-[#DCE8E2] hover:bg-[#1E332C] rounded-lg"
            >
              İletişim
            </Link>
            {isAuthenticated && (
              <Link
                href="/panel"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-[#7AD9B4] hover:bg-[#1E332C] rounded-lg"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Kullanıcı Paneli</span>
              </Link>
            )}
            {isAuthenticated && user?.isAdmin && (
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-[#7AD9B4] hover:bg-[#1E332C] rounded-lg"
              >
                <Shield className="w-4 h-4" />
                <span>Admin Moderasyon</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
