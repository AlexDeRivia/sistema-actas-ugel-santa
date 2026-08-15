import { Check, X } from "lucide-react";

const REQUISITOS = [
  { label: "Mínimo 8 caracteres", test: (v) => v.length >= 8 },
  { label: "Una letra mayúscula", test: (v) => /[A-Z]/.test(v) },
  { label: "Una letra minúscula", test: (v) => /[a-z]/.test(v) },
  { label: "Un número", test: (v) => /[0-9]/.test(v) },
  { label: "Un carácter especial (ej: @, #, %)", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export default function PasswordStrengthHints({ value }) {
  return (
    <div className="mt-1.5 space-y-1">
      {REQUISITOS.map((req, idx) => {
        const cumplido = req.test(value || "");
        return (
          <div key={idx} className={`flex items-center gap-1.5 text-xs ${cumplido ? "text-emerald-600" : "text-gray-400"}`}>
            {cumplido
              ? <Check className="w-3 h-3 shrink-0" strokeWidth={2.5} />
              : <X className="w-3 h-3 shrink-0" strokeWidth={2} />
            }
            {req.label}
          </div>
        );
      })}
    </div>
  );
}