import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

function AppLayout({
  currentScreen,
  selectedMember,
  isEditingMember,
  onNavigate,
  members = [],
  products = [],
  onSelectMemberDetail,
  onResetDemoData,
  user,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (screen) => {
    onNavigate(screen);
    setMobileMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900">
      <Sidebar
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        attentionCount={0}
        activeVisitorsCount={0}
        user={user}
        onLogout={onLogout}
      />

      <div className="min-h-screen flex flex-col min-w-0 lg:pl-[248px]">
        <Topbar
          currentScreen={currentScreen}
          selectedMember={selectedMember}
          isEditingMember={isEditingMember}
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          members={members}
          products={products}
          onSelectMemberDetail={onSelectMemberDetail}
          onResetDemoData={onResetDemoData}
          user={user}
          onLogout={onLogout}
        />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;