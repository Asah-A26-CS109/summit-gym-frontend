
import { useState } from 'react';

import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import PlaceholderPage from './components/ui/PlaceholderPage';

import DashboardPage from './features/dashboard/pages/DashboardPage';
import MemberPage from './features/members/pages/MemberPage';
import MemberDetailPage from './features/members/pages/MemberDetailPage';
import MemberFormPage from './features/members/pages/MemberFormPage';

import { INITIAL_MEMBERS } from './features/members/data/memberData';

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

// Menghasilkan ID sementara untuk data simulasi.
function getNextMemberId(members) {
  const highestNumber = members.reduce((highest, member) => {
    const match = String(member.id || '').match(/(\d+)$/);
    const number = match ? Number(match[1]) : 0;

    return Math.max(highest, number);
  }, 0);

  return `MBR-${String(highestNumber + 1).padStart(4, '0')}`;
}

// Status sementara untuk simulasi frontend.
// Ambang "Segera Berakhir" belum ditetapkan oleh tim.
function getMembershipStatus(endDate) {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  const todayString = new Date(today.getTime() - offset)
    .toISOString()
    .slice(0, 10);

  return endDate < todayString ? 'Kadaluwarsa' : 'Aktif';
}

// Menyesuaikan format form dengan format data MemberPage.
function normalizeMemberData(payload, existingMember, memberId) {
  const gender =
    payload.gender === 'Wanita'
      ? 'Perempuan'
      : payload.gender === 'Laki-Laki'
        ? 'Laki-laki'
        : payload.gender;

  const paket =
    payload.paket === 'Gym+Treadmill'
      ? 'Gym + Treadmill'
      : payload.paket;

  return {
    ...existingMember,
    id: memberId,
    nama: payload.nama,
    telepon: payload.telepon,
    alamat: payload.alamat,
    gender,
    paket,
    tanggalMulai: payload.tanggalMulai,
    tanggalBerakhir: payload.tanggalBerakhir,
    status: getMembershipStatus(payload.tanggalBerakhir),
    risikoAI: existingMember?.risikoAI ?? null,
    payment: payload.payment ?? existingMember?.payment,
  };
}

function App() {
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Satu sumber state untuk seluruh halaman Member.
  const [members, setMembers] = useState(() => INITIAL_MEMBERS);

  const [selectedMember, setSelectedMember] = useState(null);

  const handleNavigate = (screen) => {
    setCurrentScreen(screen);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetDemoData = () => {
    setSelectedMember(null);
    handleNavigate('dashboard');
  };

  // Memilih member dari halaman daftar.
  const handleSelectMember = (member) => {
    setSelectedMember(member);
    handleNavigate('member-detail');
  };

  // Membuka form edit dengan data member terpilih.
  const handleEditMember = (member) => {
    setSelectedMember(member);
    handleNavigate('member-form');
  };

  // Membuka form tambah member baru.
  const handleAddMember = () => {
    setSelectedMember(null);
    handleNavigate('member-form');
  };

  // Menangani penyimpanan tambah dan edit member.
  const handleSaveMember = (payload) => {
    const existingMember = members.find(
      (member) => member.id === payload.id
    );

    const isEditing = Boolean(existingMember);

    const memberId = isEditing
      ? existingMember.id
      : getNextMemberId(members);

    const savedMember = normalizeMemberData(
      payload,
      existingMember,
      memberId
    );

    if (isEditing) {
      setMembers((currentMembers) =>
        currentMembers.map((member) =>
          member.id === memberId ? savedMember : member
        )
      );
    } else {
      setMembers((currentMembers) => [
        savedMember,
        ...currentMembers,
      ]);
    }

    setSelectedMember(savedMember);
    handleNavigate('member-detail');
  };

  const isDashboard = currentScreen === 'dashboard';
  const isMemberPage = currentScreen === 'member';
  const isMemberDetailPage = currentScreen === 'member-detail';
  const isMemberFormPage = currentScreen === 'member-form';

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
          selectedMember={selectedMember}
          isEditingMember={isMemberFormPage && Boolean(selectedMember)}
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          members={members}
          products={[]}
          onSelectMemberDetail={(memberId) => {
            const member = members.find(
              (item) => item.id === memberId
            );

            if (member) {
              handleSelectMember(member);
            }
          }}
          onResetDemoData={handleResetDemoData}
        />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {isDashboard ? (
            <DashboardPage onNavigate={handleNavigate} />
          ) : isMemberPage ? (
            <MemberPage
              members={members}
              onSelectMember={handleSelectMember}
              onAddMember={handleAddMember}
              onEditMember={handleEditMember}
            />
          ) : isMemberDetailPage ? (
            <MemberDetailPage
              member={selectedMember}
              attendance={[]}
              onBack={() => handleNavigate('member')}
              onEdit={handleEditMember}
            />
          ) : isMemberFormPage ? (
            <MemberFormPage
              key={selectedMember?.id || 'new-member'}
              member={selectedMember}
              onSave={handleSaveMember}
              onCancel={() =>
                handleNavigate(
                  selectedMember ? 'member-detail' : 'member'
                )
              }
            />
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
