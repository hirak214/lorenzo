import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = "", ...props }, ref) => {
    return (
      <div>
        {label && (
          <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full font-body text-body bg-surface-primary border border-border-default rounded-md px-space-4 py-space-3 text-text-primary placeholder:text-text-tertiary outline-none transition-colors focus:border-accent-cardinal ${className}`}
          {...props}
        />
      </div>
    );
  }
);

Input.displayName = "Input";
