
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from 'react-router-dom';

import AppLayout from '../components/layout/AppLayout';
import PlaceholderPage from '../components/ui/PlaceholderPage';
import TransactionsPage from '../features/transactions/pages/TransactionsPage';
import AttendancePage from '../features/attendance/pages/AttendancePage';
import LoginPage from '../features/authentication/pages/LoginPage';
import MemberPage from '../features/members/pages/MemberPage';
import MemberDetailPage from '../features/members/pages/MemberDetailPage';
import MemberFormPage from '../features/members/pages/MemberFormPage';
import SubscriptionPage from '../features/subscriptions/pages/SubscriptionPage';

// Menentukan halaman aktif berdasarkan URL.
function getCurrentScreen(pathname) {
  if (pathname === '/' || pathname === '/dashboard') {
    return 'member';
  }
  if (pathname === '/members') {
    return 'member';
  }

 if (pathname === '/members/new') {
  return 'member';
}

if (/^\/members\/[^/]+\/edit$/.test(pathname)) {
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

  return routeMap[pathname] || 'member';
}

// Tampilan loading.
function RouteLoading({ message }) {
  return (
    <div
      role="status"
      className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3"
    >
      <div className="mx-auto h-7 w-7 rounded-full border-2 border-slate-200 border-t-zinc-900 animate-spin" />

      <p className="text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
}

// Tampilan error.
function RouteError({ title, message, onBack }) {
  return (
    <div
      role="alert"
      className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3"
    >
      <h2 className="text-lg font-semibold text-rose-700">
        {title}
      </h2>

      <p className="text-sm text-slate-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onBack}
        className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm"
      >
        Kembali ke Data Member
      </button>
    </div>
  );
}

// Mencocokkan ID Member dari URL.
function matchesMemberId(member, id) {
  return (
    String(member.id) === id ||
    String(member.idMembership) === id
  );
}

// Halaman detail berdasarkan ID dari URL.
function MemberDetailRoute({
  members,
  membersLoading,
  selectedMember,
  isLoading,
  error,
  onBack,
  onEdit,
  onUpgradeMembership,
  onRenewMembership,
  packages = [],
  memberVisits = [],
  memberVisitsLoading = false,
  memberVisitsError = '',
  memberVisitsPagination = {},
  memberVisitsPage = 1,
  onMemberVisitsPageChange = () => {},
  memberSubscriptions = [],
  memberSubscriptionsLoading = false,
  memberSubscriptionsError = '',
  memberSubscriptionsPagination = {},
  memberSubscriptionsPage = 1,
  onMemberSubscriptionsPageChange = () => {},
}) {
  const { id } = useParams();

  // Prioritaskan data detail hasil GET /members/:id.
  const member =
    (selectedMember && matchesMemberId(selectedMember, id)
      ? selectedMember
      : null) ||
    members.find((item) => matchesMemberId(item, id));

  if (isLoading || (membersLoading && !member)) {
    return (
      <RouteLoading message="Memuat detail member..." />
    );
  }

  if (error) {
    return (
      <RouteError
        title="Gagal Memuat Detail Member"
        message={error}
        onBack={onBack}
      />
    );
  }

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
  memberVisits={memberVisits}
  memberVisitsLoading={memberVisitsLoading}
  memberVisitsError={memberVisitsError}
  memberVisitsPagination={memberVisitsPagination}
  memberVisitsPage={memberVisitsPage}
  onMemberVisitsPageChange={onMemberVisitsPageChange}
  memberSubscriptions={memberSubscriptions}
  memberSubscriptionsLoading={memberSubscriptionsLoading}
  memberSubscriptionsError={memberSubscriptionsError}
  memberSubscriptionsPagination={memberSubscriptionsPagination}
  memberSubscriptionsPage={memberSubscriptionsPage}
  onMemberSubscriptionsPageChange={onMemberSubscriptionsPageChange}
  onBack={onBack}
  onEdit={onEdit}
  onUpgradeMembership={onUpgradeMembership}
  onRenewMembership={onRenewMembership}
  packages={packages}
/>
  );
}

// Halaman tambah atau edit Member.
function MemberFormRoute({
  members,
  membersLoading,
  selectedMember,
  packages,
  packagesLoading,
  packagesError,
  detailLoading,
  detailError,
  isSaving,
  saveError,
  onSave,
  onCancel,
  isModal = false,
}) {
  const { id } = useParams();

  // Route tanpa ID digunakan untuk tambah Member.
  // Route dengan ID digunakan untuk edit Member.
  const member = id
    ? (
      (selectedMember && matchesMemberId(selectedMember, id)
        ? selectedMember
        : null) ||
      members.find((item) => matchesMemberId(item, id))
    )
    : null;

  const needsDetail = Boolean(
    id && !detailError && !Array.isArray(member?.riwayatMembership)
  );

  if (
    id &&
    (detailLoading || needsDetail || (membersLoading && !member))
  ) {
    if (isModal) {
      return (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-xl border border-slate-200 shadow-2xl p-8 text-center space-y-3">
            <div className="mx-auto h-7 w-7 rounded-full border-2 border-slate-200 border-t-zinc-900 animate-spin" />
            <p className="text-[13px] text-slate-500">
              Memuat data member...
            </p>
          </div>
        </div>
      );
    }

    return (
      <RouteLoading message="Memuat data member..." />
    );
  }

  if (id && detailError) {
    return (
      <RouteError
        title="Gagal Memuat Data Member"
        message={detailError}
        onBack={() => onCancel(null)}
      />
    );
  }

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
      packages={packages}
      packagesLoading={packagesLoading}
      packagesError={packagesError}
      isSaving={isSaving}
      saveError={saveError}
      onSave={onSave}
      onCancel={() => onCancel(member)}
      isModal={isModal}
    />
  );
}

function ProtectedRoute({ isAuthenticated, children }) {
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}

function PublicOnlyRoute({ isAuthenticated, children }) {
  if (isAuthenticated) {
    return <Navigate to="/members" replace />;
  }
    return children;
}

function AppRoutes({
  isAuthenticated = false,
  user = null,

  members = [],
  membersLoading = false,
  membersError = '',

  memberPagination = {
    page: 1,
    limit: 8,
    total_data: 0,
    total_pages: 1,
  },
  memberQuery = {
    page: 1,
    nama: '',
    status: '',
    paket: '',
  },
  onMemberQueryChange = () => {},

  packages = [],
  packagesLoading = false,
  packagesError = '',

    selectedMember = null,

  // Riwayat Kunjungan.
  memberVisits = [],
  memberVisitsLoading = false,
  memberVisitsError = '',
  memberVisitsPagination = {},
  memberVisitsPage = 1,
  onMemberVisitsPageChange = () => {},

  // Riwayat Membership.
  memberSubscriptions = [],
  memberSubscriptionsLoading = false,
  memberSubscriptionsError = '',
  memberSubscriptionsPagination = {},
  memberSubscriptionsPage = 1,
  onMemberSubscriptionsPageChange = () => {},

  detailLoading = false,
  detailError = '',

  formDetailLoading = false,
  formDetailError = '',

  memberSaving = false,
  memberSaveError = '',

  onNavigate,
  onSelectMember,
  onAddMember,
  onEditMember,
  onUpgradeMembership,
  onRenewMembership,
  onSaveMember,
  onCancelMemberForm,
  onResetDemoData,
  onSelectMemberDetail,
  onLogout,
}) {
  const location = useLocation();

  const currentScreen = getCurrentScreen(location.pathname);

  // Mengambil ID dari URL, kecuali halaman tambah Member.
  const routeMatch =
    location.pathname === '/members/new'
      ? null
      : location.pathname.match(
        /^\/members\/([^/]+)(?:\/edit)?$/
      );

  const routeMemberId = routeMatch?.[1] || null;

  // Member aktif untuk ditampilkan di Topbar.
  const activeMember = routeMemberId
    ? (
      (selectedMember &&
        matchesMemberId(selectedMember, routeMemberId)
        ? selectedMember
        : null) ||
      members.find((item) =>
        matchesMemberId(item, routeMemberId)
      )
    )
    : null;

  const isEditingMember =
    currentScreen === 'member-form' &&
    location.pathname.endsWith('/edit');

  const renderMemberList = (showAddModal = false) => (
  <>
    <MemberPage
      members={members}
      isLoading={membersLoading}
      error={membersError}
      pagination={memberPagination}
      query={memberQuery}
      onQueryChange={onMemberQueryChange}
      onSelectMember={onSelectMember}
      onAddMember={onAddMember}
      onEditMember={onEditMember}
    />

    {showAddModal && (
      <MemberFormPage
        key="new-member"
        member={null}
        packages={packages}
        packagesLoading={packagesLoading}
        packagesError={packagesError}
        isSaving={memberSaving}
        saveError={memberSaveError}
        isModal
        onSave={onSaveMember}
        onCancel={() => onCancelMemberForm(null)}
      />
    )}
  </>
);

  return (
    <Routes>
      {/* Login (Full-Screen) */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute isAuthenticated={isAuthenticated}>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <AppLayout
              currentScreen={currentScreen}
              selectedMember={activeMember}
              isEditingMember={isEditingMember}
              onNavigate={onNavigate}
              members={members}
              products={[]}
              onSelectMemberDetail={onSelectMemberDetail}
              onResetDemoData={onResetDemoData}
              user={user}
              onLogout={onLogout}
            />
          </ProtectedRoute>
        }
      >
        {/* Redirect halaman utama */}
          <Route
            index
            element={<Navigate to="/members" replace />}
/>

        {/* Redirect Dashboard lama ke halaman Member */}
        <Route
          path="dashboard"
          element={<Navigate to="/members" replace />}
        />

        {/* Daftar Member */}
        <Route
  path="members"
  element={renderMemberList()}
/>

        {/* Tambah Member */}
        <Route
  path="members/new"
  element={renderMemberList(true)}
/>

        {/* Detail Member */}
        <Route
          path="members/:id"
          element={
            <MemberDetailRoute
              members={members}
              membersLoading={membersLoading}
              selectedMember={selectedMember}
              memberVisits={memberVisits}
              memberVisitsLoading={memberVisitsLoading}
              memberVisitsError={memberVisitsError}
              memberVisitsPagination={memberVisitsPagination}
              memberVisitsPage={memberVisitsPage}
              onMemberVisitsPageChange={onMemberVisitsPageChange}
              memberSubscriptions={memberSubscriptions}
              memberSubscriptionsLoading={memberSubscriptionsLoading}
              memberSubscriptionsError={memberSubscriptionsError}
              memberSubscriptionsPagination={memberSubscriptionsPagination}
              memberSubscriptionsPage={memberSubscriptionsPage}
              onMemberSubscriptionsPageChange={onMemberSubscriptionsPageChange}
              isLoading={detailLoading}
              error={detailError}
              onBack={() => onNavigate('member')}
              onEdit={onEditMember}
              onUpgradeMembership={onUpgradeMembership}
              onRenewMembership={onRenewMembership}
              packages={packages}
            />
          }
        />

        {/* Edit Member */}
<Route
  path="members/:id/edit"
  element={
    <>
      <MemberDetailRoute
        members={members}
        membersLoading={membersLoading}
        selectedMember={selectedMember}
        memberVisits={memberVisits}
        memberVisitsLoading={memberVisitsLoading}
        memberVisitsError={memberVisitsError}
        memberVisitsPagination={memberVisitsPagination}
        memberVisitsPage={memberVisitsPage}
        onMemberVisitsPageChange={onMemberVisitsPageChange}
        memberSubscriptions={memberSubscriptions}
        memberSubscriptionsLoading={memberSubscriptionsLoading}
        memberSubscriptionsError={memberSubscriptionsError}
        memberSubscriptionsPagination={memberSubscriptionsPagination}
        memberSubscriptionsPage={memberSubscriptionsPage}
        onMemberSubscriptionsPageChange={onMemberSubscriptionsPageChange}
        isLoading={detailLoading}
        error={detailError}
        onBack={() => onNavigate('member')}
        onEdit={onEditMember}
        onUpgradeMembership={onUpgradeMembership}
        onRenewMembership={onRenewMembership}
        packages={packages}
      />

      <MemberFormRoute
        members={members}
        membersLoading={membersLoading}
        selectedMember={selectedMember}
        packages={packages}
        packagesLoading={packagesLoading}
        packagesError={packagesError}
        detailLoading={formDetailLoading}
        detailError={formDetailError}
        isSaving={memberSaving}
        saveError={memberSaveError}
        onSave={onSaveMember}
        onCancel={onCancelMemberForm}
        isModal
      />
    </>
  }
/>

        {/* Halaman Attendance */}
        <Route
          path="attendance"
          element={<AttendancePage />}
        />

        <Route
          path="subscriptions"
          element={<SubscriptionPage />}
        />

        {/* Transaksi */}
        <Route
          path="transactions"
          element={<TransactionsPage />}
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

        {/* URL tidak dikenal */}
        <Route
          path="*"
          element={
            <Navigate
              to={isAuthenticated ? '/members' : '/login'}
              replace
            />
          }
        />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
