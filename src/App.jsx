
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AppRoutes from './routes/AppRoutes';

import { INITIAL_MEMBERS } from './features/members/data/memberData';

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
  const navigate = useNavigate();

  // Satu sumber state untuk seluruh halaman Member.
  const [members, setMembers] = useState(() => INITIAL_MEMBERS);

  const [selectedMember, setSelectedMember] = useState(null);

  // Navigasi berdasarkan URL.
  const navigateTo = (path) => {
    navigate(path);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Menghubungkan navigasi lama dengan URL React Router.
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
        navigateTo(
          `/members/${encodeURIComponent(
            selectedMember.idMembership ?? selectedMember.id
          )}`
        );
      } else {
        navigateTo('/members');
      }

      return;
    }

    if (screen === 'member-form') {
      if (selectedMember) {
        navigateTo(
          `/members/${encodeURIComponent(
            selectedMember.idMembership ?? selectedMember.id
          )}/edit`
        );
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

    const memberId = member.idMembership ?? member.id;

    navigateTo(`/members/${encodeURIComponent(memberId)}`);
  };

  // Membuka form edit dengan data Member terpilih.
  const handleEditMember = (member) => {
    setSelectedMember(member);

    const memberId = member.idMembership ?? member.id;

    navigateTo(`/members/${encodeURIComponent(memberId)}/edit`);
  };

  // Membuka form tambah Member baru.
  const handleAddMember = () => {
    setSelectedMember(null);
    navigateTo('/members/new');
  };

  // Menangani penyimpanan tambah dan edit Member.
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

    const savedMemberId =
      savedMember.idMembership ?? savedMember.id;

    navigateTo(
      `/members/${encodeURIComponent(savedMemberId)}`
    );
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

  return (
    <AppRoutes
      members={members}
      selectedMember={selectedMember}
      onNavigate={handleNavigate}
      onSelectMember={handleSelectMember}
      onAddMember={handleAddMember}
      onEditMember={handleEditMember}
      onSaveMember={handleSaveMember}
      onCancelMemberForm={handleCancelMemberForm}
      onResetDemoData={handleResetDemoData}
      onSelectMemberDetail={handleSelectMemberDetail}
    />
  );
}

export default App;
