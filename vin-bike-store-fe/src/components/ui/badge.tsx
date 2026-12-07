import * as React from "react"
import { cn } from "@/lib/utils"

type Tone = "default" | "secondary" | "neutral" | "info" | "success" | "warning" | "destructive" | "danger" | "outline"

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: Tone
  /** Show a small colored dot before the label. */
  dot?: boolean
}

const tones: Record<Tone, { box: string; dot: string }> = {
  default: { box: "bg-slate-900 text-white ring-slate-900", dot: "bg-white" },
  secondary: { box: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" },
  neutral: { box: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" },
  outline: { box: "bg-white text-slate-700 ring-slate-200", dot: "bg-slate-400" },
  info: { box: "bg-blue-50 text-blue-700 ring-blue-200/70", dot: "bg-blue-500" },
  success: { box: "bg-emerald-50 text-emerald-700 ring-emerald-200/70", dot: "bg-emerald-500" },
  warning: { box: "bg-amber-50 text-amber-800 ring-amber-200/80", dot: "bg-amber-500" },
  destructive: { box: "bg-red-50 text-red-700 ring-red-200/70", dot: "bg-red-500" },
  danger: { box: "bg-red-50 text-red-700 ring-red-200/70", dot: "bg-red-500" },
}

function Badge({ className, variant = "neutral", dot = false, children, ...props }: BadgeProps) {
  const tone = tones[variant]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset",
        tone.box,
        className,
      )}
      {...props}
    >
      {dot && <span aria-hidden="true" className={cn("size-1.5 rounded-full", tone.dot)} />}
      {children}
    </span>
  )
}

export { Badge }
export type { Tone as BadgeTone }
