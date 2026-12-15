import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const base = "h-12 px-6 rounded-[10px] text-sm font-semibold transition-colors";
  const styles: Record<Variant, string> = {
    primary: "bg-orange text-white hover:bg-orange-hover active:bg-orange-active",
    ghost: "bg-transparent text-ink border border-rule hover:bg-wash",
  };

  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />;
}
