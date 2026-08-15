import { useState, forwardRef } from "react";
import { Eye, EyeOff } from "lucide-react";


const PasswordInput = forwardRef(function PasswordInput(
  { className = "", ...props },
  ref
) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        ref={ref}
        type={visible ? "text" : "password"}
        className={`${className} pr-10`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        tabIndex={-1}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
      >
        {visible
          ? <EyeOff className="w-4 h-4" strokeWidth={2} />
          : <Eye className="w-4 h-4" strokeWidth={2} />
        }
      </button>
    </div>
  );
});

export default PasswordInput;