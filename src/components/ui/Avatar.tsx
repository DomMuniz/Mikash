import { cn } from "@/lib/cn";

type AvatarSize = "sm" | "md" | "lg";

const sizes: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

interface AvatarProps {
  initials: string;
  size?: AvatarSize;
  /** Se informado, o avatar é anunciado por leitores de tela; caso contrário é decorativo. */
  label?: string;
  className?: string;
}

export function Avatar({ initials, size = "md", label, className }: AvatarProps) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800",
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}