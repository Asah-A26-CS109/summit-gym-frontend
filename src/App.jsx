
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import AppRoutes from './routes/AppRoutes';
import { useAuth } from './features/authentication/hooks/useAuth';

import {
  getMembers,
  getMemberById,
  getMemberVisits,
  getMemberSubscriptions,
  createMember,
  updateMember,
  upgradeMembership as upgradeMembershipApi,
} from './features/members/api/memberApi';

import { getPackages } from './features/members/api/packageApi';
import { renewSubscription as renewSubscriptionApi } from './features/subscriptions/api/subscriptionApi';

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

  // Metadata pagination dari backend.
const [memberPagination, setMemberPagination] = useState({
  page: 1,
  limit: 8,
  total_data: 0,
  total_pages: 1,
});

// Query pencarian dan filter Member.
const [memberQuery, setMemberQuery] = useState({
  page: 1,
  nama: '',
  status: '',
  paket: '',
});

  // State daftar Paket.
  const [packages, setPackages] = useState([]);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [packagesError, setPackagesError] = useState('');

  // State Detail Member.
  const [selectedMember, setSelectedMember] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  // State Riwayat Kunjungan.
const [memberVisits, setMemberVisits] = useState([]);
const [memberVisitsLoading, setMemberVisitsLoading] = useState(false);
const [memberVisitsError, setMemberVisitsError] = useState('');
const [memberVisitsPage, setMemberVisitsPage] = useState(1);
const [memberVisitsPagination, setMemberVisitsPagination] = useState({
  page: 1,
  limit: 8,
  total_data: 0,
  total_pages: 1,
});

// State Riwayat Membership.
const [memberSubscriptions, setMemberSubscriptions] = useState([]);
const [memberSubscriptionsLoading, setMemberSubscriptionsLoading] = useState(false);
const [memberSubscriptionsError, setMemberSubscriptionsError] = useState('');
const [memberSubscriptionsPage, setMemberSubscriptionsPage] = useState(1);
const [memberSubscriptionsPagination, setMemberSubscriptionsPagination] = useState({
  page: 1,
  limit: 8,
  total_data: 0,
  total_pages: 1,
});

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

  // Mengambil daftar Member dengan pagination dan filter.
useEffect(() => {
  if (!accessToken) return;

  let isActive = true;

  const fetchMembers = async () => {
    setMembersLoading(true);
    setMembersError('');

    try {
      const result = await getMembers(accessToken, memberQuery);

      if (isActive) {
        setMembers(result.members);
        setMemberPagination(result.pagination);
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
}, [accessToken, memberQuery]);

  // Mengambil daftar Paket.
  useEffect(() => {
    if (!accessToken) return;

    let isActive = true;

    const fetchPackages = async () => {
      setPackagesLoading(true);
      setPackagesError('');

      try {
        const data = await getPackages(accessToken, {
  satuan_durasi: 'Bulan',
});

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
  setSelectedMember((current) => ({
    ...current,
    ...detail,

    paket:
      detail.paket && detail.paket !== '-'
        ? detail.paket
        : current?.paket || '-',

    tanggalMulai:
      detail.tanggalMulai ||
      current?.tanggalMulai ||
      '',

    tanggalBerakhir:
      detail.tanggalBerakhir ||
      current?.tanggalBerakhir ||
      '',

    status:
      detail.status && detail.status !== 'Belum tersedia'
        ? detail.status
        : current?.status || 'Belum tersedia',
  }));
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

  // Mengambil Riwayat Kunjungan Member.
useEffect(() => {
  if (
    !accessToken ||
    !routeMemberId ||
    (!isMemberDetailRoute && !isMemberEditRoute)
  ) {
    return;
  }

  let isActive = true;

  const fetchMemberVisits = async () => {
    setMemberVisitsLoading(true);
    setMemberVisitsError('');

    try {
      const result = await getMemberVisits(
        routeMemberId,
        accessToken,
        memberVisitsPage
      );

      if (isActive) {
        setMemberVisits(result.visits);
        setMemberVisitsPagination(result.pagination);
      }
    } catch (error) {
      if (isActive) {
        setMemberVisits([]);
        setMemberVisitsError(
          error.message || 'Gagal mengambil riwayat kunjungan.'
        );
      }
    } finally {
      if (isActive) {
        setMemberVisitsLoading(false);
      }
    }
  };

  fetchMemberVisits();

  return () => {
    isActive = false;
  };
}, [
  accessToken,
  routeMemberId,
  isMemberDetailRoute,
  isMemberEditRoute,
  memberVisitsPage,
]);

// Mengambil Riwayat Membership Member.
useEffect(() => {
  if (
    !accessToken ||
    !routeMemberId ||
    (!isMemberDetailRoute && !isMemberEditRoute)
  ) {
    return;
  }

  let isActive = true;

  const fetchMemberSubscriptions = async () => {
    setMemberSubscriptionsLoading(true);
    setMemberSubscriptionsError('');

    try {
      const result = await getMemberSubscriptions(
        routeMemberId,
        accessToken,
        memberSubscriptionsPage
      );

      if (isActive) {
        setMemberSubscriptions(result.subscriptions);
        setMemberSubscriptionsPagination(result.pagination);
      }
    } catch (error) {
      if (isActive) {
        setMemberSubscriptions([]);
        setMemberSubscriptionsError(
          error.message || 'Gagal mengambil riwayat membership.'
        );
      }
    } finally {
      if (isActive) {
        setMemberSubscriptionsLoading(false);
      }
    }
  };

  fetchMemberSubscriptions();

  return () => {
    isActive = false;
  };
}, [
  accessToken,
  routeMemberId,
  isMemberDetailRoute,
  isMemberEditRoute,
  memberSubscriptionsPage,
]);

  // Mengubah query pagination dan filter Member.
  const handleMemberQueryChange = useCallback((changes) => {
  setMemberQuery((current) => ({
    ...current,
    ...changes,
  }));
}, []);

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
      dashboard: '/members',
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

    navigateTo(routes[screen] || '/members');
  };

// Reset data riwayat ketika memilih Member lain.
const resetMemberHistory = () => {
  setMemberVisitsPage(1);
  setMemberSubscriptionsPage(1);

  setMemberVisits([]);
  setMemberSubscriptions([]);

  setMemberVisitsPagination({
    page: 1,
    limit: 8,
    total_data: 0,
    total_pages: 1,
  });

  setMemberSubscriptionsPagination({
    page: 1,
    limit: 8,
    total_data: 0,
    total_pages: 1,
  });

  setMemberVisitsError('');
  setMemberSubscriptionsError('');
};

  // Memilih Member dari daftar.
  const handleSelectMember = (member) => {
    setSelectedMember(member);
    setDetailError('');
    resetMemberHistory();
    const memberId = member.idMembership ?? member.id;

    navigateTo(`/members/${encodeURIComponent(memberId)}`);
  };

  // Membuka form edit.
  const handleEditMember = (member) => {
    const memberId = member.idMembership ?? member.id;
    const isSameMember =
      selectedMember &&
      String(selectedMember.idMembership ?? selectedMember.id) ===
        String(memberId);

    setSelectedMember(member);
    if (!Array.isArray(member?.riwayatMembership)) {
      setFormDetailLoading(true);
    }
    setFormDetailError('');
    setMemberSaveError('');
    if (!isSameMember) {
      resetMemberHistory();
    }

    navigateTo(`/members/${encodeURIComponent(memberId)}/edit`);
  };

  // Membuka form tambah.
  const handleAddMember = () => {
    setSelectedMember(null);
    setMemberSaveError('');
    navigateTo('/members/new');
  };

  // POST: Upgrade Membership.
const handleUpgradeMembership = async (payload) => {
  if (!accessToken) {
    throw new Error(
      'Access token tidak tersedia. Silakan login kembali.'
    );
  }

  const idMembership = Number(payload.id_membership);

  if (!idMembership) {
    throw new Error('ID Membership tidak valid.');
  }

  // Kirim request upgrade ke backend.
  await upgradeMembershipApi(accessToken, {
    id_membership: idMembership,
    metode_pembayaran: payload.metode_pembayaran,
    status_pembayaran: payload.status_pembayaran,
  });

  // Ambil ulang Detail Member, Riwayat Membership,
  // dan daftar Member setelah upgrade berhasil.
  const [
    detailResult,
    subscriptionsResult,
    membersResult,
  ] = await Promise.allSettled([
    getMemberById(idMembership, accessToken),
    getMemberSubscriptions(idMembership, accessToken, 1),
    getMembers(accessToken, memberQuery),
  ]);

  // Refresh Detail Member.
  if (detailResult.status === 'fulfilled') {
    setSelectedMember(detailResult.value);
    setDetailError('');
  } else {
    setDetailError(
      'Upgrade berhasil, tetapi detail Member gagal diperbarui. Muat ulang halaman.'
    );
  }

  // Refresh Riwayat Membership.
  if (subscriptionsResult.status === 'fulfilled') {
    setMemberSubscriptions(
      subscriptionsResult.value.subscriptions
    );

    setMemberSubscriptionsPagination(
      subscriptionsResult.value.pagination
    );

    setMemberSubscriptionsPage(1);
    setMemberSubscriptionsError('');
  } else {
    setMemberSubscriptionsError(
      'Upgrade berhasil, tetapi riwayat membership gagal diperbarui.'
    );
  }

  // Refresh daftar Member.
  if (membersResult.status === 'fulfilled') {
    setMembers(membersResult.value.members);
    setMemberPagination(membersResult.value.pagination);
    setMembersError('');
  } else {
    setMembersError(
      'Upgrade berhasil, tetapi daftar Member gagal diperbarui.'
    );
  }
};

  // POST: Perpanjang Membership.
const handleRenewMembership = async (payload) => {
  if (!accessToken) {
    throw new Error(
      'Access token tidak tersedia. Silakan login kembali.'
    );
  }

  const idMembership = Number(payload.id_membership);

  if (!idMembership) {
    throw new Error('ID Membership tidak valid.');
  }

  await renewSubscriptionApi(accessToken, {
    id_membership: idMembership,
    id_paket: Number(payload.id_paket),
    tanggal_mulai: payload.tanggal_mulai,
    metode_pembayaran: payload.metode_pembayaran,
    status_pembayaran: payload.status_pembayaran,
  });

  const [
    detailResult,
    subscriptionsResult,
    membersResult,
  ] = await Promise.allSettled([
    getMemberById(idMembership, accessToken),
    getMemberSubscriptions(idMembership, accessToken, 1),
    getMembers(accessToken, memberQuery),
  ]);

  if (detailResult.status === 'fulfilled') {
    setSelectedMember(detailResult.value);
    setDetailError('');
  } else {
    setDetailError(
      'Perpanjangan berhasil, tetapi detail Member gagal diperbarui. Muat ulang halaman.'
    );
  }

  if (subscriptionsResult.status === 'fulfilled') {
    setMemberSubscriptions(
      subscriptionsResult.value.subscriptions
    );
    setMemberSubscriptionsPagination(
      subscriptionsResult.value.pagination
    );
    setMemberSubscriptionsPage(1);
    setMemberSubscriptionsError('');
  } else {
    setMemberSubscriptionsError(
      'Perpanjangan berhasil, tetapi riwayat membership gagal diperbarui.'
    );
  }

  if (membersResult.status === 'fulfilled') {
    setMembers(membersResult.value.members);
    setMemberPagination(membersResult.value.pagination);
    setMembersError('');
  } else {
    setMembersError(
      'Perpanjangan berhasil, tetapi daftar Member gagal diperbarui.'
    );
  }
};

  // POST atau PATCH Member.
const handleSaveMember = async (payload) => {
  if (!accessToken) {
    setMemberSaveError(
      'Access token belum tersedia. Silakan login terlebih dahulu.'
    );
    return;
  }

  const isEditing = Boolean(payload.idMembership);
  const memberId = payload.idMembership;

  setMemberSaving(true);
  setMemberSaveError('');

  try {
    if (isEditing) {
      // PATCH: Memperbarui Member.
      const apiPayload = mapMemberUpdatePayload(payload);

      await updateMember(
        memberId,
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

  setMemberSaveError('');

  if (isEditing) {
    // Mengambil ulang detail setelah PATCH berhasil.
    try {
      const updatedDetail = await getMemberById(
        memberId,
        accessToken
      );

      setSelectedMember(updatedDetail);
      setDetailError('');
    } catch (error) {
      setDetailError(
        `Member berhasil diperbarui, tetapi detail gagal dimuat ulang: ${error.message}`
      );
    }

    // Kembali ke Detail Member.
    navigateTo(`/members/${encodeURIComponent(memberId)}`);
  } else {
    // Kembali ke daftar setelah Add berhasil.
    setSelectedMember(null);
    navigateTo('/members');
  }

  setMemberSaving(false);

  // Refresh daftar Member.
  setMembersLoading(true);
  setMembersError('');

  try {
    const result = await getMembers(accessToken, memberQuery);

    setMembers(result.members);
    setMemberPagination(result.pagination);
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
    navigateTo('/members');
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
      memberPagination={memberPagination}
      memberQuery={memberQuery}
      onMemberQueryChange={handleMemberQueryChange}
      packages={packages}
      packagesLoading={packagesLoading}
      packagesError={packagesError}
      selectedMember={selectedMember}
      memberVisits={memberVisits}
      memberVisitsLoading={memberVisitsLoading}
      memberVisitsError={memberVisitsError}
      memberVisitsPagination={memberVisitsPagination}
      memberVisitsPage={memberVisitsPage}
      onMemberVisitsPageChange={setMemberVisitsPage}
      memberSubscriptions={memberSubscriptions}
      memberSubscriptionsLoading={memberSubscriptionsLoading}
      memberSubscriptionsError={memberSubscriptionsError}
      memberSubscriptionsPagination={memberSubscriptionsPagination}
      memberSubscriptionsPage={memberSubscriptionsPage}
      onMemberSubscriptionsPageChange={setMemberSubscriptionsPage}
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
      onUpgradeMembership={handleUpgradeMembership}
      onRenewMembership={handleRenewMembership}
      onSaveMember={handleSaveMember}
      onCancelMemberForm={handleCancelMemberForm}
      onResetDemoData={handleResetDemoData}
      onSelectMemberDetail={handleSelectMemberDetail}
      onLogout={handleLogout}
    />
  );
}

export default App;
