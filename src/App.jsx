
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import AppRoutes from './routes/AppRoutes';
import { useAuth } from './features/authentication/hooks/useAuth';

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

function App({ accessToken: propAccessToken = null }) {
  const {
    accessToken: authAccessToken,
    user,
    logout,
  } = useAuth();

  const accessToken = propAccessToken ?? authAccessToken;

  const navigate = useNavigate();
  const location = useLocation();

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

  // Mengidentifikasi halaman berdasarkan URL.
  const isMemberDetailRoute =
    location.pathname !== '/members/new' &&
    /^\/members\/[^/]+$/.test(location.pathname);

  const isMemberEditRoute =
    /^\/members\/[^/]+\/edit$/.test(location.pathname);

  const routeMemberMatch =
    location.pathname === '/members/new'
      ? null
      : location.pathname.match(
        /^\/members\/([^/]+)(?:\/edit)?$/
      );

  const routeMemberId = routeMemberMatch
    ? decodeURIComponent(routeMemberMatch[1])
    : null;

  // Memastikan selectedMember sesuai dengan ID pada URL.
  const selectedMemberMatchesRoute =
    selectedMember &&
    (
      String(selectedMember.idMembership) === routeMemberId ||
      String(selectedMember.id) === routeMemberId
    );

  const selectedMemberHasDetail =
    selectedMemberMatchesRoute &&
    Array.isArray(selectedMember.riwayatMembership);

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

  // Mengambil detail Member saat membuka halaman detail atau edit.
  useEffect(() => {
    if (
      !accessToken ||
      !routeMemberId ||
      (!isMemberDetailRoute && !isMemberEditRoute) ||
      selectedMemberHasDetail
    ) {
      return;
    }

    let isActive = true;

    const fetchMemberDetail = async () => {
      if (isMemberEditRoute) {
        setFormDetailLoading(true);
        setFormDetailError('');
      } else {
        setDetailLoading(true);
        setDetailError('');
      }

      try {
        const detail = await getMemberById(
          routeMemberId,
          accessToken
        );

        if (isActive) {
          setSelectedMember(detail);
        }
      } catch (error) {
        if (isActive) {
          if (isMemberEditRoute) {
            setFormDetailError(
              error.message || 'Gagal mengambil data Member untuk diedit.'
            );
          } else {
            setDetailError(
              error.message || 'Gagal mengambil detail Member.'
            );
          }
        }
      } finally {
        if (isActive) {
          setFormDetailLoading(false);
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
    routeMemberId,
    isMemberDetailRoute,
    isMemberEditRoute,
    selectedMemberHasDetail,
  ]);

  // Navigasi berdasarkan URL.
  const navigateTo = (path) => {
    navigate(path);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Menghubungkan navigasi Sidebar dan Topbar dengan URL.
  const handleNavigate = (screen) => {
    const routes = {
      dashboard: '/dashboard',
      member: '/members',
      kehadiran: '/attendance',
      langganan: '/subscriptions',
      transaksi: '/transactions',
      produk: '/products',
      analitik: '/analytics',
      pengaturan: '/settings',
      login: '/login',
    };

    if (screen === 'member-detail') {
      if (selectedMember) {
        const memberId =
          selectedMember.idMembership ?? selectedMember.id;

        navigateTo(`/members/${encodeURIComponent(memberId)}`);
      } else {
        navigateTo('/members');
      }

      return;
    }

    if (screen === 'member-form') {
      if (selectedMember) {
        const memberId =
          selectedMember.idMembership ?? selectedMember.id;

        navigateTo(`/members/${encodeURIComponent(memberId)}/edit`);
      } else {
        navigateTo('/members/new');
      }

      return;
    }

    navigateTo(routes[screen] || '/dashboard');
  };

  // Memilih Member dari daftar.
  const handleSelectMember = (member) => {
    setSelectedMember(member);
    setDetailError('');

    const memberId = member.idMembership ?? member.id;

    navigateTo(`/members/${encodeURIComponent(memberId)}`);
  };

  // Membuka form edit.
  const handleEditMember = (member) => {
    setSelectedMember(member);
    setFormDetailError('');
    setMemberSaveError('');

    const memberId = member.idMembership ?? member.id;

    navigateTo(`/members/${encodeURIComponent(memberId)}/edit`);
  };

  // Membuka form tambah.
  const handleAddMember = () => {
    setSelectedMember(null);
    setMemberSaveError('');
    navigateTo('/members/new');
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
    navigateTo('/members');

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

  // Membatalkan form tambah atau edit.
  const handleCancelMemberForm = (member) => {
    if (member) {
      setSelectedMember(member);

      const memberId = member.idMembership ?? member.id;

      navigateTo(`/members/${encodeURIComponent(memberId)}`);
    } else {
      setSelectedMember(null);
      navigateTo('/members');
    }
  };

  // Mencari Member dari global search Topbar.
  const handleSelectMemberDetail = (memberId) => {
    const member = members.find(
      (item) =>
        String(item.id) === String(memberId) ||
        String(item.idMembership) === String(memberId)
    );

    if (member) {
      handleSelectMember(member);
    }
  };

  // Reset navigasi demo.
  const handleResetDemoData = () => {
    setSelectedMember(null);
    navigateTo('/dashboard');
  };

  // Keluar dari sesi aktif.
  const handleLogout = async () => {
    await logout();
    setMembers([]);
    setPackages([]);
    setSelectedMember(null);
    setMembersError('');
    setPackagesError('');
    navigate('/login', { replace: true });
  };

  return (
    <AppRoutes
      isAuthenticated={Boolean(accessToken)}
      user={user}
      members={members}
      membersLoading={membersLoading}
      membersError={membersError}
      packages={packages}
      packagesLoading={packagesLoading}
      packagesError={packagesError}
      selectedMember={selectedMember}
      detailLoading={detailLoading}
      detailError={detailError}
      formDetailLoading={formDetailLoading}
      formDetailError={formDetailError}
      memberSaving={memberSaving}
      memberSaveError={memberSaveError}
      onNavigate={handleNavigate}
      onSelectMember={handleSelectMember}
      onAddMember={handleAddMember}
      onEditMember={handleEditMember}
      onSaveMember={handleSaveMember}
      onCancelMemberForm={handleCancelMemberForm}
      onResetDemoData={handleResetDemoData}
      onSelectMemberDetail={handleSelectMemberDetail}
      onLogout={handleLogout}
    />
  );
}

export default App;
