import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from 'react-router-dom';

import AppLayout from '../components/layout/AppLayout';
import PlaceholderPage from '../components/ui/PlaceholderPage';

import DashboardPage from '../features/dashboard/pages/DashboardPage';
import MemberPage from '../features/members/pages/MemberPage';
import MemberDetailPage from '../features/members/pages/MemberDetailPage';
import MemberFormPage from '../features/members/pages/MemberFormPage';

// Menentukan halaman aktif berdasarkan URL.
function getCurrentScreen(pathname) {
  if (pathname === '/' || pathname === '/dashboard') {
    return 'dashboard';
  }

  if (pathname === '/members') {
    return 'member';
  }

  if (pathname === '/members/new' ||
      /^\/members\/[^/]+\/edit$/.test(pathname)) {
    return 'member-form';
  }

  if (/^\/members\/[^/]+$/.test(pathname)) {
    return 'member-detail';
  }

  const routeMap = {
    '/attendance': 'kehadiran',
    '/subscriptions': 'langganan',
    '/transactions': 'transaksi',
    '/products': 'produk',
    '/analytics': 'analitik',
    '/settings': 'pengaturan',
    '/login': 'login',
  };

  return routeMap[pathname] || 'dashboard';
}

// Halaman detail berdasarkan ID dari URL.
function MemberDetailRoute({
  members,
  selectedMember,
  onBack,
  onEdit,
}) {
  const { id } = useParams();

  const member =
    members.find(
      (item) =>
        String(item.id) === id ||
        String(item.idMembership) === id
    ) ||
    (String(selectedMember?.id) === id
      ? selectedMember
      : null);

  if (!member) {
    return (
      <PlaceholderPage
        title="Member tidak ditemukan"
        onBack={onBack}
      />
    );
  }

  return (
    <MemberDetailPage
      member={member}
      attendance={[]}
      onBack={onBack}
      onEdit={onEdit}
    />
  );
}

// Halaman tambah atau edit member.
function MemberFormRoute({
  members,
  selectedMember,
  onSave,
  onCancel,
}) {
  const { id } = useParams();

  const member = id
    ? members.find(
        (item) =>
          String(item.id) === id ||
          String(item.idMembership) === id
      ) ||
      (String(selectedMember?.id) === id
        ? selectedMember
        : null)
    : null;

  if (id && !member) {
    return (
      <PlaceholderPage
        title="Member tidak ditemukan"
        onBack={() => onCancel(null)}
      />
    );
  }

  return (
    <MemberFormPage
      key={member?.id || 'new-member'}
      member={member}
      onSave={onSave}
      onCancel={() => onCancel(member)}
    />
  );
}

function AppRoutes({
  members = [],
  selectedMember = null,
  onNavigate,
  onSelectMember,
  onAddMember,
  onEditMember,
  onSaveMember,
  onCancelMemberForm,
  onResetDemoData,
}) {
  const location = useLocation();

  const currentScreen = getCurrentScreen(location.pathname);

  const routeMemberId = location.pathname.match(
    /^\/members\/([^/]+)/
  )?.[1];

  const activeMember =
    selectedMember ||
    members.find(
      (item) =>
        String(item.id) === routeMemberId ||
        String(item.idMembership) === routeMemberId
    ) ||
    null;

  const isEditingMember =
    currentScreen === 'member-form' &&
    location.pathname.endsWith('/edit');

  const handleSelectMemberDetail = (memberId) => {
    const member = members.find(
      (item) =>
        String(item.id) === String(memberId) ||
        String(item.idMembership) === String(memberId)
    );

    if (member) {
      onSelectMember(member);
    }
  };

  return (
    <Routes>
      <Route
        element={
          <AppLayout
            currentScreen={currentScreen}
            selectedMember={activeMember}
            isEditingMember={isEditingMember}
            onNavigate={onNavigate}
            members={members}
            products={[]}
            onSelectMemberDetail={handleSelectMemberDetail}
            onResetDemoData={onResetDemoData}
          />
        }
      >
        <Route
          index
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="dashboard"
          element={<DashboardPage onNavigate={onNavigate} />}
        />

        <Route
          path="members"
          element={
            <MemberPage
              members={members}
              onSelectMember={onSelectMember}
              onAddMember={onAddMember}
              onEditMember={onEditMember}
            />
          }
        />

        <Route
          path="members/new"
          element={
            <MemberFormRoute
              members={members}
              onSave={onSaveMember}
              onCancel={onCancelMemberForm}
            />
          }
        />

        <Route
          path="members/:id"
          element={
            <MemberDetailRoute
              members={members}
              selectedMember={selectedMember}
              onBack={() => onNavigate('member')}
              onEdit={onEditMember}
            />
          }
        />

        <Route
          path="members/:id/edit"
          element={
            <MemberFormRoute
              members={members}
              selectedMember={selectedMember}
              onSave={onSaveMember}
              onCancel={onCancelMemberForm}
            />
          }
        />

        <Route
          path="attendance"
          element={
            <PlaceholderPage
              title="Kehadiran"
              onBack={() => onNavigate('dashboard')}
            />
          }
        />

        <Route
          path="subscriptions"
          element={
            <PlaceholderPage
              title="Langganan & Paket"
              onBack={() => onNavigate('dashboard')}
            />
          }
        />

        <Route
          path="transactions"
          element={
            <PlaceholderPage
              title="Transaksi"
              onBack={() => onNavigate('dashboard')}
            />
          }
        />

        <Route
          path="products"
          element={
            <PlaceholderPage
              title="Produk F&B"
              onBack={() => onNavigate('dashboard')}
            />
          }
        />

        <Route
          path="analytics"
          element={
            <PlaceholderPage
              title="Analitik Membership"
              onBack={() => onNavigate('dashboard')}
            />
          }
        />

        <Route
          path="settings"
          element={
            <PlaceholderPage
              title="Pengaturan"
              onBack={() => onNavigate('dashboard')}
            />
          }
        />

        <Route
          path="login"
          element={
            <PlaceholderPage
              title="Login"
              onBack={() => onNavigate('dashboard')}
            />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Route>
    </Routes>
  );
}

export default AppRoutes;