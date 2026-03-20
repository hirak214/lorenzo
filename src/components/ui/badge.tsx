type BadgeVariant = "default" | "cardinal" | "brass" | "success" | "outline" | "subtle";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-surface-elevated text-text-secondary",
  cardinal: "bg-accent-cardinal text-text-inverse",
  brass: "bg-accent-brass-muted text-accent-brass",
  success: "bg-semantic-success text-text-inverse",
  outline: "border border-border-default text-text-secondary",
  subtle: "bg-transparent text-text-tertiary",
};

export function Badge({ variant = "default", children, className = "" }: BadgeProps) {
  return (
    <span className={`inline-block font-body text-caption uppercase tracking-[1px] px-space-3 py-[3px] rounded-sm ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
}
