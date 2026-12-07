import * as React from "react"
import { cn } from "@/lib/utils"

const fieldBase =
  "w-full rounded-lg border bg-white text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-vf-blue focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, error, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    aria-invalid={error || props["aria-invalid"]}
    className={cn(
      fieldBase,
      "h-10 px-3",
      "file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-semibold",
      error ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-200",
      className,
    )}
    {...props}
  />
))
Input.displayName = "Input"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, error, rows = 4, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={rows}
    aria-invalid={error || props["aria-invalid"]}
    className={cn(
      fieldBase,
      "block resize-y px-3 py-2.5 leading-6",
      error ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-200",
      className,
    )}
    {...props}
  />
))
Textarea.displayName = "Textarea"

export { Input, Textarea }
