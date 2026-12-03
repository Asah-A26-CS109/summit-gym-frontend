
import { useState } from 'react';

import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import PlaceholderPage from './components/ui/PlaceholderPage';
import DashboardPage from './features/dashboard/pages/DashboardPage';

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
            <DashboardPage onNavigate={handleNavigate} />
          ) : (
            <PlaceholderPage
              title={SCREEN_TITLES[currentScreen] || 'Summit Gym'}
              onBack={() => handleNavigate('dashboard')}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
