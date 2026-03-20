import { ButtonHTMLAttributes, forwardRef } from "react";

type ButtonVariant = "primary" | "secondary" | "brass" | "ghost" | "whatsapp";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-accent-cardinal text-text-inverse hover:bg-accent-cardinal-hover",
  secondary: "bg-transparent text-text-primary border border-border-default hover:border-border-strong",
  brass: "bg-accent-brass text-text-primary hover:opacity-90",
  ghost: "bg-transparent text-text-secondary underline underline-offset-4 px-0",
  whatsapp: "bg-whatsapp text-white hover:brightness-110",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", className = "", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`font-body text-caption uppercase tracking-[1.5px] px-space-5 py-space-3 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
