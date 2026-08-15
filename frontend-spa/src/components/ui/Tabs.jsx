import { useState } from "react";

export default function Tabs({ tabs, children }) {
  const [activa, setActiva] = useState(0);

  return (
    <div>
      <div className="flex gap-1 border-b border-gray-200 mb-6 overflow-x-auto">
        {tabs.map((tab, idx) => (
          <button
            key={tab}
            onClick={() => setActiva(idx)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition ${
              activa === idx
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div>{children[activa]}</div>
    </div>
  );
}