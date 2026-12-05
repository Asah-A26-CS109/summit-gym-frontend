
import { useEffect, useState } from 'react';

import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import PlaceholderPage from './components/ui/PlaceholderPage';

import DashboardPage from './features/dashboard/pages/DashboardPage';
import MemberPage from './features/members/pages/MemberPage';
import MemberDetailPage from './features/members/pages/MemberDetailPage';
import MemberFormPage from './features/members/pages/MemberFormPage';

import {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
} from './features/members/api/memberApi';

import { getPackages } from './features/members/api/packageApi';

import {
  mapMemberCreatePayload,
  mapMemberUpdatePayload,
} from './features/members/utils/memberMapper';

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

function App({ accessToken = null }) {
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // State daftar Member.
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState('');

  // State daftar Paket.
  const [packages, setPackages] = useState([]);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [packagesError, setPackagesError] = useState('');

  // State Detail Member.
  const [selectedMember, setSelectedMember] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  // State saat mengambil detail untuk form edit.
  const [formDetailLoading, setFormDetailLoading] = useState(false);
  const [formDetailError, setFormDetailError] = useState('');

  // State penyimpanan Member.
  const [memberSaving, setMemberSaving] = useState(false);
  const [memberSaveError, setMemberSaveError] = useState('');

  const selectedMemberId = selectedMember?.idMembership;
  const selectedMemberHasDetail = Boolean(
    selectedMember?.riwayatMembership
  );

  // Mengambil daftar Member.
  useEffect(() => {
    if (!accessToken) return;

    let isActive = true;

    const fetchMembers = async () => {
      setMembersLoading(true);
      setMembersError('');

      try {
        const data = await getMembers(accessToken);

        if (isActive) {
          setMembers(data);
        }
      } catch (error) {
        if (isActive) {
          setMembers([]);
          setMembersError(
            error.message || 'Gagal mengambil data Member.'
          );
        }
      } finally {
        if (isActive) {
          setMembersLoading(false);
        }
      }
    };

    fetchMembers();

    return () => {
      isActive = false;
    };
  }, [accessToken]);

  // Mengambil daftar Paket.
  useEffect(() => {
    if (!accessToken) return;

    let isActive = true;

    const fetchPackages = async () => {
      setPackagesLoading(true);
      setPackagesError('');

      try {
        const data = await getPackages(accessToken);

        if (isActive) {
          setPackages(data);
        }
      } catch (error) {
        if (isActive) {
          setPackages([]);
          setPackagesError(
            error.message || 'Gagal mengambil daftar paket.'
          );
        }
      } finally {
        if (isActive) {
          setPackagesLoading(false);
        }
      }
    };

    fetchPackages();

    return () => {
      isActive = false;
    };
  }, [accessToken]);

  // Mengambil Detail Member ketika halaman detail dibuka.
  useEffect(() => {
    if (
      !accessToken ||
      currentScreen !== 'member-detail' ||
      !selectedMemberId ||
      selectedMemberHasDetail
    ) {
      return;
    }

    let isActive = true;

    const fetchMemberDetail = async () => {
      setDetailLoading(true);
      setDetailError('');

      try {
        const detail = await getMemberById(
          selectedMemberId,
          accessToken
        );

        if (isActive) {
          setSelectedMember(detail);
        }
      } catch (error) {
        if (isActive) {
          setDetailError(
            error.message || 'Gagal mengambil detail Member.'
          );
        }
      } finally {
        if (isActive) {
          setDetailLoading(false);
        }
      }
    };

    fetchMemberDetail();

    return () => {
      isActive = false;
    };
  }, [
    accessToken,
    currentScreen,
    selectedMemberId,
    selectedMemberHasDetail,
  ]);

  // Mengambil detail lengkap sebelum membuka form edit.
  // Diperlukan ketika tombol Edit ditekan langsung dari MemberPage.
  useEffect(() => {
    if (
      !accessToken ||
      currentScreen !== 'member-form' ||
      !selectedMemberId ||
      selectedMemberHasDetail
    ) {
      return;
    }

    let isActive = true;

    const fetchFormMemberDetail = async () => {
      setFormDetailLoading(true);
      setFormDetailError('');

      try {
        const detail = await getMemberById(
          selectedMemberId,
          accessToken
        );

        if (isActive) {
          setSelectedMember(detail);
        }
      } catch (error) {
        if (isActive) {
          setFormDetailError(
            error.message || 'Gagal mengambil data Member untuk diedit.'
          );
        }
      } finally {
        if (isActive) {
          setFormDetailLoading(false);
        }
      }
    };

    fetchFormMemberDetail();

    return () => {
      isActive = false;
    };
  }, [
    accessToken,
    currentScreen,
    selectedMemberId,
    selectedMemberHasDetail,
  ]);

  const handleNavigate = (screen) => {
    setCurrentScreen(screen);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetDemoData = () => {
    setSelectedMember(null);
    handleNavigate('dashboard');
  };

  // Memilih Member dari daftar.
  const handleSelectMember = (member) => {
    setSelectedMember(member);
    setDetailError('');
    handleNavigate('member-detail');
  };

  // Membuka form edit.
  const handleEditMember = (member) => {
    setSelectedMember(member);
    setFormDetailError('');
    setMemberSaveError('');
    handleNavigate('member-form');
  };

  // Membuka form tambah.
  const handleAddMember = () => {
    setSelectedMember(null);
    setMemberSaveError('');
    handleNavigate('member-form');
  };

  // POST atau PATCH Member.
  const handleSaveMember = async (payload) => {
    if (!accessToken) {
      setMemberSaveError(
        'Access token belum tersedia. Silakan login terlebih dahulu.'
      );
      return;
    }

    setMemberSaving(true);
    setMemberSaveError('');

    try {
      if (payload.idMembership) {
        // PATCH: Memperbarui Member.
        const apiPayload = mapMemberUpdatePayload(payload);

        await updateMember(
          payload.idMembership,
          apiPayload,
          accessToken
        );
      } else {
        // POST: Menambahkan Member baru.
        const apiPayload = mapMemberCreatePayload(payload);

        await createMember(apiPayload, accessToken);
      }
    } catch (error) {
      setMemberSaveError(
        error.message || 'Gagal menyimpan data Member.'
      );
      setMemberSaving(false);
      return;
    }

    setMemberSaving(false);
    setSelectedMember(null);
    setMemberSaveError('');

    // Kembali ke daftar setelah backend mengonfirmasi penyimpanan.
    handleNavigate('member');

    // Mengambil ulang daftar agar data mengikuti database.
    setMembersLoading(true);
    setMembersError('');

    try {
      const updatedMembers = await getMembers(accessToken);
      setMembers(updatedMembers);
    } catch (error) {
      setMembersError(
        `Data berhasil disimpan, tetapi daftar Member gagal diperbarui: ${error.message}`
      );
    } finally {
      setMembersLoading(false);
    }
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
          isEditingMember={
            isMemberFormPage && Boolean(selectedMember)
          }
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
              isLoading={membersLoading}
              error={membersError}
              onSelectMember={handleSelectMember}
              onAddMember={handleAddMember}
              onEditMember={handleEditMember}
            />
          ) : isMemberDetailPage ? (
            detailLoading ? (
              <div
                role="status"
                className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3"
              >
                <div className="mx-auto h-7 w-7 rounded-full border-2 border-slate-200 border-t-zinc-900 animate-spin" />
                <p className="text-sm text-slate-500">
                  Memuat detail member...
                </p>
              </div>
            ) : detailError ? (
              <div
                role="alert"
                className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3"
              >
                <h2 className="text-lg font-semibold text-rose-700">
                  Gagal Memuat Detail Member
                </h2>

                <p className="text-sm text-slate-500">
                  {detailError}
                </p>

                <button
                  type="button"
                  onClick={() => handleNavigate('member')}
                  className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm"
                >
                  Kembali ke Data Member
                </button>
              </div>
            ) : (
              <MemberDetailPage
                member={selectedMember}
                attendance={[]}
                onBack={() => handleNavigate('member')}
                onEdit={handleEditMember}
              />
            )
          ) : isMemberFormPage ? (
            formDetailLoading ? (
              <div
                role="status"
                className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3"
              >
                <div className="mx-auto h-7 w-7 rounded-full border-2 border-slate-200 border-t-zinc-900 animate-spin" />
                <p className="text-sm text-slate-500">
                  Memuat data Member...
                </p>
              </div>
            ) : formDetailError ? (
              <div
                role="alert"
                className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3"
              >
                <h2 className="text-lg font-semibold text-rose-700">
                  Gagal Memuat Data Member
                </h2>

                <p className="text-sm text-slate-500">
                  {formDetailError}
                </p>

                <button
                  type="button"
                  onClick={() => handleNavigate('member')}
                  className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm"
                >
                  Kembali ke Data Member
                </button>
              </div>
            ) : (
              <MemberFormPage
                key={selectedMember?.id || 'new-member'}
                member={selectedMember}
                packages={packages}
                packagesLoading={packagesLoading}
                packagesError={packagesError}
                isSaving={memberSaving}
                saveError={memberSaveError}
                onSave={handleSaveMember}
                onCancel={() =>
                  handleNavigate(
                    selectedMember ? 'member-detail' : 'member'
                  )
                }
              />
            )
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
