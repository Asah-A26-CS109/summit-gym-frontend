import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  ChevronRight,
  LogOut,
  X,
  ArrowRight,
} from 'lucide-react';

export const Topbar = ({
  currentScreen,
  selectedMember,
  isEditingMember,
  onNavigate,
  onOpenMobileMenu,
  members,
  products,
  onSelectMemberDetail,
  onResetDemoData,
  user,
  onLogout,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }

      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getBreadcrumbs = () => {
    switch (currentScreen) {
      case 'dashboard':
        return [{ label: 'Dashboard' }];

      case 'member':
        return [{ label: 'Data Member' }];

      case 'member-detail':
        return [
          { label: 'Data Member', screen: 'member' },
          { label: selectedMember ? selectedMember.nama : 'Detail Member' },
        ];

      case 'member-form':
        return [
          { label: 'Data Member', screen: 'member' },
          {
            label: isEditingMember
              ? 'Edit Informasi Member'
              : 'Tambah Member Baru',
          },
        ];

      case 'kehadiran':
        return [{ label: 'Kehadiran' }];

      case 'langganan':
        return [{ label: 'Langganan & Paket' }];

      case 'transaksi':
        return [{ label: 'Transaksi' }];

      case 'produk':
        return [{ label: 'Produk F&B' }];

      case 'analitik':
        return [{ label: 'Fitur Tambahan' }, { label: 'Analitik Membership' }];

      case 'pengaturan':
        return [{ label: 'Sistem' }, { label: 'Pengaturan Opsi & Dropdown' }];

      default:
        return [{ label: 'Summit Gym' }];
    }
  };

  const breadcrumbs = getBreadcrumbs();

  const matchedMembers = searchQuery.trim()
    ? members
      .filter(
        (m) =>
          m.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.telepon.includes(searchQuery)
      )
      .slice(0, 4)
    : [];

  const matchedProducts = searchQuery.trim()
    ? products
      .filter(
        (p) =>
          p.namaProduk.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.idProduk.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .slice(0, 3)
    : [];

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">

      {/* Left: Mobile Menu + Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Buka navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav
          className="flex items-center gap-1.5 text-[14px] min-w-0"
          aria-label="Breadcrumb"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;

            return (
              <React.Fragment key={idx}>
                {crumb.screen && !isLast ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(crumb.screen)}
                    className="text-zinc-500 hover:text-zinc-900 font-medium transition-colors truncate"
                  >
                    {crumb.label}
                  </button>
                ) : (
                  <span
                    className={`truncate ${isLast
                      ? 'font-semibold text-zinc-900'
                      : 'text-zinc-500 font-medium'
                      }`}
                  >
                    {crumb.label}
                  </span>
                )}

                {!isLast && (
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Right: Search, Notification, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">

        {/* Global Search */}
        <div
          className="relative hidden md:block w-64 lg:w-72"
          ref={searchRef}
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />

            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Cari member, ID, atau produk..."
              className="w-full pl-9 pr-8 py-1.5 text-[13px] bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 transition-all"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg py-2 z-40">
              <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Hasil Pencarian Cepat
              </div>

              {matchedMembers.length === 0 &&
                matchedProducts.length === 0 ? (
                <div className="px-3 py-4 text-center text-[13px] text-slate-500">
                  Tidak ditemukan data untuk &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="divide-y divide-slate-100">

                  {/* Member Results */}
                  {matchedMembers.length > 0 && (
                    <div className="py-1">
                      <div className="px-3 py-1 text-[11px] font-medium text-slate-400">
                        Member ({matchedMembers.length})
                      </div>

                      {matchedMembers.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            onSelectMemberDetail(m.id);
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium text-slate-800 truncate">
                              {m.nama}
                            </div>

                            <div className="text-[11.5px] text-slate-500">
                              {m.id} · {m.paket}
                            </div>
                          </div>

                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Product Results */}
                  {matchedProducts.length > 0 && (
                    <div className="py-1">
                      <div className="px-3 py-1 text-[11px] font-medium text-slate-400">
                        Produk ({matchedProducts.length})
                      </div>

                      {matchedProducts.map((p) => (
                        <button
                          key={p.idProduk}
                          type="button"
                          onClick={() => {
                            onNavigate('produk');
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="text-[13px] font-medium text-slate-800">
                              {p.namaProduk}
                            </div>

                            <div className="text-[11.5px] text-slate-500">
                              Stok: {p.stok} · {p.kategori}
                            </div>
                          </div>

                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-lg hover:bg-slate-100 border border-slate-200/80 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-[#18181B] text-[#FDD103] text-[12px] font-semibold flex items-center justify-center">
              {user?.initials || 'AD'}
            </div>

            <div className="hidden sm:block text-left">
              <div className="text-[12.5px] font-semibold text-slate-800 leading-none">
                {user?.name || 'Administrator'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 leading-none">
                {user?.role || 'Administrator'}
              </div>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-40">
              <div className="px-3.5 py-2 border-b border-slate-100">
                <div className="text-[13px] font-semibold text-slate-900 truncate">
                  {user?.name || 'Administrator'}
                </div>
                <div className="text-[11.5px] text-slate-500 truncate">
                  {user?.email || 'admin@summitgym.id'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout?.();
                }}
                className="w-full px-3.5 py-2 text-left text-[13px] text-rose-600 hover:bg-rose-50/60 flex items-center gap-2.5"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>Keluar</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};