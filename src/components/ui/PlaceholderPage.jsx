import { ArrowRight } from 'lucide-react';

function PlaceholderPage({ title, onBack }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h1 className="text-xl font-semibold text-slate-900">
        {title}
      </h1>

      <p className="text-sm text-slate-500 mt-2">
        Halaman ini akan dikembangkan sesuai pembagian fitur dalam Project Plan.
      </p>

      <button
        type="button"
        onClick={onBack}
        className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-950"
      >
        Kembali ke Dashboard
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

export default PlaceholderPage;