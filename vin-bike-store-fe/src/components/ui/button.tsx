import * as React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

type Variant = "default" | "primary" | "secondary" | "outline" | "ghost" | "danger" | "danger-soft"
type Size = "default" | "sm" | "lg" | "icon" | "icon-sm"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  isLoading?: boolean
}

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-blue-100 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0"

const variants: Record<Variant, string> = {
  primary: "bg-vf-blue text-white shadow-sm hover:bg-vf-blue-dark",
  default: "bg-slate-900 text-white shadow-sm hover:bg-slate-800",
  secondary: "border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900",
  outline: "border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  danger: "bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-100",
  "danger-soft": "text-red-600 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-100",
}

const sizes: Record<Size, string> = {
  default: "h-10 px-4",
  sm: "h-8 px-3 text-xs",
  lg: "h-11 px-5",
  icon: "size-9",
  "icon-sm": "size-8",
}

export function buttonClasses({ variant = "default", size = "default", className }: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className)
}

function LoadingIcon() {
  return (
    <svg className="size-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", isLoading, children, disabled, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {isLoading && <LoadingIcon />}
      {children}
    </button>
  ),
)
Button.displayName = "Button"

type ButtonLinkProps = React.ComponentProps<typeof Link> & { variant?: Variant; size?: Size }

function ButtonLink({ className, variant = "default", size = "default", ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />
}

export { Button, ButtonLink }
