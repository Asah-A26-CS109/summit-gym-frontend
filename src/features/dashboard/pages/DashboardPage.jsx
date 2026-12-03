
import { CalendarCheck2, Users } from 'lucide-react';

function DashboardPage({ onNavigate }) {
  return (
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
            onClick={() => onNavigate('kehadiran')}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-[13.5px] flex items-center gap-2"
          >
            <CalendarCheck2 className="w-4 h-4" />
            Check-in
          </button>

          <button
            type="button"
            onClick={() => onNavigate('member')}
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
}

export default DashboardPage;
