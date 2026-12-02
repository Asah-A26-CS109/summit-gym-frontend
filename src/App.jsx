import { useState } from 'react';
import { ArrowRight, CalendarCheck2, Users } from 'lucide-react';

import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';

const SCREEN_TITLES = {
  dashboard: 'Dashboard',
  member: 'Data Member',
  'member-detail': 'Detail Member',
  'member-form': 'Form Member',
  kehadiran: 'Kehadiran',
  langganan: 'Langganan & Paket',
  transaksi: 'Transaksi',
  produk: 'Produk F&B',
  analitik: 'Analitik Membership',
  pengaturan: 'Pengaturan',
  login: 'Login',
};

function App() {
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (screen) => {
    setCurrentScreen(screen);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetDemoData = () => {
    setCurrentScreen('dashboard');
    setMobileMenuOpen(false);
  };

  const renderDashboardShell = () => (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[24px] lg:text-[26px] font-semibold text-slate-900 tracking-tight">
              Dashboard
            </h1>

            <span className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600 tracking-wide">
              DATA SIMULASI
            </span>
          </div>

          <p className="text-[13.5px] text-slate-500 mt-0.5">
            Ringkasan aktivitas dan kondisi keanggotaan Summit Gym.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleNavigate('kehadiran')}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-[13.5px] flex items-center gap-2"
          >
            <CalendarCheck2 className="w-4 h-4" />
            Check-in
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('member')}
            className="px-3.5 py-2 rounded-lg bg-[#18181B] hover:bg-zinc-800 text-white font-medium text-[13.5px] flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            Tambah Member
          </button>
        </div>
      </div>

      {/* KPI Cards - Temporary placeholders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Member', color: 'slate' },
          { label: 'Membership Aktif', color: 'teal' },
          { label: 'Segera Berakhir', color: 'amber' },
          { label: 'Kadaluwarsa', color: 'rose' },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-xl border border-slate-200/80 p-5"
          >
            <span className="text-[13px] font-medium text-slate-500">
              {item.label}
            </span>

            <div className="text-[28px] font-semibold text-slate-900 mt-1">
              —
            </div>
          </div>
        ))}
      </div>

      {/* Dashboard Content Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-[15px] font-semibold text-slate-900">
              Perlu Perhatian
            </h2>
          </div>

          <div className="p-8 text-center">
            <p className="text-[13px] text-slate-500">
              Data member akan ditampilkan setelah modul keanggotaan dikembangkan.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-[15px] font-semibold text-slate-900">
              Aktivitas Gym
            </h2>
          </div>

          <div className="p-8 text-center">
            <p className="text-[13px] text-slate-500">
              Aktivitas akan ditampilkan setelah modul kehadiran dikembangkan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const isDashboard = currentScreen === 'dashboard';

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900">
      <Sidebar
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        attentionCount={0}
        activeVisitorsCount={0}
      />

      <div className="min-h-screen flex flex-col min-w-0 lg:pl-[248px]">
        <Topbar
          currentScreen={currentScreen}
          selectedMember={null}
          isEditingMember={false}
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          members={[]}
          products={[]}
          onSelectMemberDetail={() => handleNavigate('member-detail')}
          onResetDemoData={handleResetDemoData}
        />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {isDashboard ? (
            renderDashboardShell()
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h1 className="text-xl font-semibold text-slate-900">
                {SCREEN_TITLES[currentScreen] || 'Summit Gym'}
              </h1>

              <p className="text-sm text-slate-500 mt-2">
                Halaman ini akan dikembangkan sesuai pembagian fitur dalam Project Plan.
              </p>

              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-950"
              >
                Kembali ke Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;