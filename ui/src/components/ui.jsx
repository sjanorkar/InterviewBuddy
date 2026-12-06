export function ResponseBox({ result }) {
  if (!result) return null;

  const base = 'mt-4 rounded-xl p-4 text-sm border';
  const style = result.ok
    ? `${base} bg-green-50 border-green-200 text-green-900`
    : `${base} bg-red-50 border-red-200 text-red-900`;

  return (
    <div className={style}>
      <pre className="whitespace-pre-wrap break-words font-mono text-xs">
        {JSON.stringify(result.data, null, 2)}
      </pre>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

export const inputCls =
  'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400';

export function PrimaryBtn({ onClick, loading, children }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-lg transition cursor-pointer"
    >
      {loading ? 'Loading…' : children}
    </button>
  );
}

export function Card({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-1">{title}</h2>
      {subtitle && <p className="text-gray-500 text-sm mb-4">{subtitle}</p>}
      {children}
    </div>
  );
}
