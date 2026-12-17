'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Home,
  PlusCircle,
  Heart,
  MessageSquare,
  Settings as SettingsIcon,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Shield,
  ArrowUpRight,
} from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/body/redux/hooks';
import {
  selectUser,
  selectIsAuthenticated,
  logoutAsync,
} from '@/body/redux/slices/auth/AuthSlice';
import ProfileSection from '@/body/panel/components/ProfileSection';
import MyListings from './components/MyListings';
import CreateListing from '@/body/panel/components/CreateListing';
import FavoriteListings from '@/body/panel/components/FavoriteListings';
import Settings from '@/body/panel/components/Settings';
import Messages from '@/body/panel/components/Messages';
import { selectTotalUnread, fetchThreads } from '@/body/redux/slices/message/MessageSlice';
import { selectMyListings, fetchMyListings } from '@/body/redux/slices/listing/ListingSlice';
import { selectFavorites, fetchMyFavorites } from '@/body/redux/slices/favorite/FavoriteSlice';
import { ListingStatus } from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import UserAvatar from '@/body/panel/components/UserAvatar';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

export default function Panel() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const totalUnread = useAppSelector(selectTotalUnread);
  const myListings = useAppSelector(selectMyListings);
  const favorites = useAppSelector(selectFavorites);

  const [activeMenu, setActiveMenu] = useState<string>('profile');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const activeListingsCount = myListings.filter(
    (listing) => listing.status === ListingStatus.Active
  ).length;
  const favoritesCount = favorites.length;

  const menuItems: MenuItem[] = [
    {
      id: 'profile',
      label: 'Profilim',
      icon: <User className="w-4 h-4" />,
      description: 'Kişisel bilgilerinizi, fotoğrafınızı ve şifrenizi yönetin',
    },
    {
      id: 'my-listings',
      label: 'İlanlarım',
      icon: <Home className="w-4 h-4" />,
      description: 'Yayındaki, onay bekleyen ve pasif ilanlarınız',
    },
    {
      id: 'create-listing',
      label: 'İlan Ver',
      icon: <PlusCircle className="w-4 h-4" />,
      description: 'Yeni bir satılık veya kiralık ilan oluşturun',
    },
    {
      id: 'favorites',
      label: 'Favorilerim',
      icon: <Heart className="w-4 h-4" />,
      description: 'Kaydettiğiniz ilanlar ve kişisel takip notlarınız',
    },
    {
      id: 'messages',
      label: 'Mesajlarım',
      icon: <MessageSquare className="w-4 h-4" />,
      description: 'Alıcı ve satıcı görüşmeleri ile fiyat teklifleri',
    },
    {
      id: 'settings',
      label: 'Ayarlar',
      icon: <SettingsIcon className="w-4 h-4" />,
      description: 'Gizlilik, iletişim görünürlüğü ve bildirim tercihleri',
    },
  ];

  useEffect(() => {
    if (isAuthenticated && user) {
      dispatch(fetchThreads());
      dispatch(fetchMyListings());
      dispatch(fetchMyFavorites({ page: 1, pageSize: 100 }));

      const interval = setInterval(() => {
        dispatch(fetchThreads());
      }, 20000);

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, user?.id, dispatch]);

  useEffect(() => {
    const handleSwitchTab = (event: CustomEvent) => {
      const { tab } = event.detail;
      if (tab && menuItems.some((item) => item.id === tab)) {
        setActiveMenu(tab);
      }
    };

    window.addEventListener('switchPanelTab', handleSwitchTab as EventListener);
    return () =>
      window.removeEventListener('switchPanelTab', handleSwitchTab as EventListener);
  }, []);

  const handleLogout = async () => {
    await dispatch(logoutAsync()).unwrap();
    router.push('/login');
  };

  const renderContent = () => {
    switch (activeMenu) {
      case 'profile':
        return <ProfileSection />;
      case 'my-listings':
        return <MyListings />;
      case 'create-listing':
        return <CreateListing />;
      case 'favorites':
        return <FavoriteListings />;
      case 'messages':
        return <Messages />;
      case 'settings':
        return <Settings />;
      default:
        return <ProfileSection />;
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const activeItem = menuItems.find((i) => i.id === activeMenu) || menuItems[0];

  return (
    <div className="bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(21,37,32,0.06)] flex flex-col lg:flex-row min-h-[720px] animate-survey-settle">
      {/* Mobile Drawer Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-[#152520]/50 z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Left Deep Survey Pine Rail */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 lg:w-64 bg-[#152520] text-[#F5F3EE] border-r border-[#263C34] flex flex-col shrink-0 transition-transform duration-200 ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Account Header */}
        <div className="p-5 border-b border-[#263C34] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar
              name={user.name}
              surname={user.surname}
              profilePictureUrl={user.profilePictureUrl}
              size="md"
            />
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[#F5F3EE] truncate">
                {user.name} {user.surname}
              </p>
              <p className="text-xs text-[#9AB0A6] truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#9AB0A6] hover:text-white hover:bg-[#1E332C]"
            aria-label="Menüyü kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1">
          {menuItems.map((item) => {
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveMenu(item.id);
                  setIsMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1B6B50] text-[#F5F3EE] font-semibold'
                    : 'text-[#C2D2CA] hover:bg-[#1E332C] hover:text-[#F5F3EE]'
                }`}
              >
                <span className={isActive ? 'text-[#F5F3EE]' : 'text-[#7AA393]'}>
                  {item.icon}
                </span>
                <span className="flex-1 text-left">{item.label}</span>
                {item.id === 'messages' && totalUnread > 0 && (
                  <span className="font-mono-tabular px-2 py-0.5 rounded-full bg-[#C24D2C] text-white text-[11px] font-bold">
                    {totalUnread}
                  </span>
                )}
                {isActive && <ChevronRight className="w-4 h-4 opacity-70" />}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-[#263C34] space-y-1.5">
          {user.isAdmin && (
            <Link
              href="/admin"
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#1E332C] border border-[#2C463D] text-xs font-semibold text-[#D6E5DE] hover:bg-[#264037] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#5FD0A5]" />
                <span>Admin Moderasyon</span>
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#8FB0A2]" />
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#F2B3A0] hover:bg-[#2B2220] hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Oturumu Kapat</span>
          </button>
        </div>
      </aside>

      {/* Main Content Surface */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#F5F3EE]/60">
        {/* Section Header */}
        <header className="px-5 sm:px-8 py-5 bg-[#FCFBF8] border-b border-[#DDD7CA] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#DDD7CA] bg-[#F5F3EE] text-[#171F1C]"
              aria-label="Panel menüsünü aç"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#171F1C] leading-tight">
                {activeItem.label}
              </h1>
              <p className="text-xs sm:text-sm text-[#5C6762] mt-0.5">
                {activeItem.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {activeMenu !== 'create-listing' && (
              <button
                type="button"
                onClick={() => setActiveMenu('create-listing')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Yeni İlan Ver</span>
              </button>
            )}
            <Link
              href="/listing"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FCFBF8] hover:bg-[#ECE8DF] text-[#171F1C] border border-[#C4BCAC] rounded-xl text-xs font-semibold transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-[#1B6B50]" />
              <span>Kataloğa Dön</span>
            </Link>
          </div>
        </header>

        {/* Body */}
        <div className="p-5 sm:p-8 flex-1 space-y-6">
          {activeMenu === 'profile' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setActiveMenu('my-listings')}
                className="text-left bg-[#FCFBF8] p-5 rounded-xl border border-[#DDD7CA] hover:border-[#1B6B50] transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-[#5C6762]">Aktif İlanlar</p>
                  <p className="font-mono-tabular text-2xl font-bold text-[#152520] mt-1">
                    {activeListingsCount}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#E3F1EB] text-[#124B38] flex items-center justify-center shrink-0">
                  <Home className="w-5 h-5" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveMenu('favorites')}
                className="text-left bg-[#FCFBF8] p-5 rounded-xl border border-[#DDD7CA] hover:border-[#1B6B50] transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-[#5C6762]">Favorilerim</p>
                  <p className="font-mono-tabular text-2xl font-bold text-[#152520] mt-1">
                    {favoritesCount}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#FCECE7] text-[#C24D2C] flex items-center justify-center shrink-0">
                  <Heart className="w-5 h-5" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveMenu('messages')}
                className="text-left bg-[#FCFBF8] p-5 rounded-xl border border-[#DDD7CA] hover:border-[#1B6B50] transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-[#5C6762]">Okunmamış Mesaj</p>
                  <p className="font-mono-tabular text-2xl font-bold text-[#152520] mt-1">
                    {totalUnread}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#FBF3E0] text-[#A97617] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
              </button>
            </div>
          )}

          <div className="bg-[#FCFBF8] rounded-2xl border border-[#DDD7CA] overflow-hidden">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
