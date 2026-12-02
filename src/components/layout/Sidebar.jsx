import {
  LayoutDashboard,
  Users,
  CalendarCheck2,
  CreditCard,
  ReceiptText,
  Package,
  BarChart3,
  Settings,
  LogOut,
  X,
  ChevronRight,
} from 'lucide-react';

import { BrandMark } from '../ui/BrandMark';

export const Sidebar = ({
  currentScreen,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  attentionCount,
  activeVisitorsCount,
}) => {
  const coreNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'member', label: 'Member', icon: Users },
    {
      id: 'kehadiran',
      label: 'Kehadiran',
      icon: CalendarCheck2,
      badge: activeVisitorsCount > 0 ? activeVisitorsCount : undefined,
      badgeVariant: 'indigo',
    },
    {
      id: 'langganan',
      label: 'Langganan',
      icon: CreditCard,
      badge: attentionCount > 0 ? attentionCount : undefined,
      badgeVariant: 'amber',
    },
    { id: 'transaksi', label: 'Transaksi', icon: ReceiptText },
    { id: 'produk', label: 'Produk', icon: Package },
  ];

  const isNavActive = (itemId) => {
    if (
      itemId === 'member' &&
      ['member', 'member-detail', 'member-form'].includes(currentScreen)
    ) {
      return true;
    }

    return currentScreen === itemId;
  };

  const handleSelect = (screen) => {
    onNavigate(screen);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full w-[248px] bg-[#141417] text-zinc-300 select-none border-r border-zinc-800/80">

      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-zinc-800/80 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <BrandMark size="md" />

          <div>
            <div className="text-[15px] font-semibold text-white tracking-tight leading-tight">
              Summit Gym
            </div>
            <div className="text-[11px] font-medium text-zinc-400 tracking-wide">
              Sistem Manajemen
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
          aria-label="Tutup menu navigasi"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-6 px-3.5 space-y-6">
        <nav className="space-y-1" aria-label="Navigasi Utama">
          {coreNavItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-all ${
                  active
                    ? 'bg-zinc-800/90 text-white font-semibold'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#FDD103]" />
                )}

                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      active ? 'text-[#FDD103]' : 'text-zinc-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 text-[11px] font-semibold rounded-md ${
                      item.badgeVariant === 'amber'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-zinc-800 text-zinc-200 border border-zinc-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Optional Navigation */}
        <div className="pt-4 border-t border-zinc-800/80 space-y-1">
          <button
            type="button"
            onClick={() => handleSelect('analitik')}
            className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-all ${
              currentScreen === 'analitik'
                ? 'bg-zinc-800/90 text-white font-semibold'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'
            }`}
          >
            {currentScreen === 'analitik' && (
              <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#FDD103]" />
            )}

            <div className="flex items-center gap-3">
              <BarChart3
                className={`w-[18px] h-[18px] shrink-0 ${
                  currentScreen === 'analitik'
                    ? 'text-[#FDD103]'
                    : 'text-zinc-400'
                }`}
              />
              <span>Analitik</span>
            </div>

            <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
          </button>

          <button
            type="button"
            onClick={() => handleSelect('pengaturan')}
            className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-all ${
              currentScreen === 'pengaturan'
                ? 'bg-zinc-800/90 text-white font-semibold'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'
            }`}
          >
            {currentScreen === 'pengaturan' && (
              <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#FDD103]" />
            )}

            <div className="flex items-center gap-3">
              <Settings
                className={`w-[18px] h-[18px] shrink-0 ${
                  currentScreen === 'pengaturan'
                    ? 'text-[#FDD103]'
                    : 'text-zinc-400'
                }`}
              />
              <span>Pengaturan</span>
            </div>
          </button>
        </div>
      </div>

      {/* Admin Profile Footer */}
      <div className="p-3.5 border-t border-zinc-800/80 bg-zinc-900/60 shrink-0">
        <div className="flex items-center justify-between gap-2.5 p-2 rounded-lg bg-zinc-900 border border-zinc-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[#FDD103] font-semibold text-[12px] shrink-0">
              AP
            </div>

            <div className="min-w-0">
              <div className="text-[13px] font-medium text-white truncate">
                Ardiansyah Putra
              </div>
              <div className="text-[11px] text-zinc-400 truncate">
                Administrator
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSelect('login')}
            title="Keluar ke Halaman Login"
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-[248px]">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Collapsible Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/60 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        >
          <div
            className="relative h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};