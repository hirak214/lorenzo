interface AvatarProps {
  name: string;
  image?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeStyles = {
  sm: "w-6 h-6 text-[10px]",
  md: "w-8 h-8 text-sm",
  lg: "w-14 h-14 text-h3",
};

export function Avatar({ name, image, size = "md", className = "" }: AvatarProps) {
  const initial = name.charAt(0).toUpperCase();

  if (image) {
    return (
      <img src={image} alt={name} className={`${sizeStyles[size]} object-cover ${className}`} />
    );
  }

  return (
    <div className={`${sizeStyles[size]} rounded-full bg-accent-brass-muted text-accent-brass font-semibold flex items-center justify-center flex-shrink-0 ${className}`}>
      {initial}
    </div>
  );
}
