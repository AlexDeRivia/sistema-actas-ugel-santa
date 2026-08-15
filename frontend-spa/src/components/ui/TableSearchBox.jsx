export default function TableSearchBox({ value, onChange, placeholder = "Filtrar..." }) {
  return (
    <div className="relative mb-3">
      <svg
        className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
        fill="none" viewBox="0 0 24 24" stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-md pl-9 pr-3 py-2 text-sm bg-gray-50 focus:bg-white focus:border-blue-300 transition"
      />
    </div>
  );
}