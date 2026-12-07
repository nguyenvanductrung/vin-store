"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown, Search, X } from "@/components/icons"
import { cn } from "@/lib/utils"

export type Option<V extends string = string> = {
  label: string
  value: V
  disabled?: boolean
  description?: string
}

type SelectSize = "sm" | "md" | "lg"

type BaseProps<V extends string> = {
  options: readonly Option<V>[]
  placeholder?: string
  className?: string
  /** Extra classes for the trigger button (border, background, text…). */
  triggerClassName?: string
  disabled?: boolean
  error?: boolean
  size?: SelectSize
  /** Short text shown before the value inside the trigger, e.g. "Sắp xếp". */
  prefix?: React.ReactNode
  /** Show a search box in the menu. Defaults to true when there are more than 8 options. */
  searchable?: boolean
  searchPlaceholder?: string
  /** Show an × button that resets the value. */
  clearable?: boolean
  emptyText?: string
  /** Form field name; renders a hidden input so native <form> submits still work. */
  name?: string
  required?: boolean
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  "data-field"?: string
  onBlur?: () => void
}

type SingleProps<V extends string> = BaseProps<V> & {
  multiple?: false
  value?: V | ""
  onChange?: (value: V) => void
}

type MultiProps<V extends string> = BaseProps<V> & {
  multiple: true
  value?: V[]
  onChange?: (value: V[]) => void
}

export type SelectProps<V extends string = string> = SingleProps<V> | MultiProps<V>

const sizeClasses: Record<SelectSize, string> = {
  sm: "min-h-9 rounded-lg px-3 py-1.5 text-sm",
  md: "min-h-10 rounded-lg px-3 py-1.5 text-sm shadow-sm",
  lg: "min-h-12 rounded-xl px-4 py-2.5 text-sm",
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()

export function Select<V extends string = string>(props: SelectProps<V>) {
  const {
    options,
    placeholder = "Chọn...",
    className,
    triggerClassName,
    disabled = false,
    error = false,
    size = "md",
    prefix,
    searchable = options.length > 8,
    searchPlaceholder = "Tìm kiếm...",
    clearable = false,
    emptyText = "Không có dữ liệu",
    name,
    required,
    id,
    onBlur,
  } = props
  const multiple = props.multiple === true
  const rawValue = props.value
  const selectedValues = React.useMemo<string[]>(
    () => (Array.isArray(rawValue) ? rawValue : rawValue !== undefined ? [rawValue] : []),
    [rawValue],
  )

  const reactId = React.useId()
  const triggerId = id ?? `select-${reactId}`
  const listboxId = `${triggerId}-listbox`

  const [isOpen, setIsOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(-1)
  const [position, setPosition] = React.useState<{ top: number; left: number; width: number; maxHeight: number; placement: "bottom" | "top" } | null>(null)

  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const typeahead = React.useRef({ text: "", timer: 0 })

  const filtered = React.useMemo(() => {
    const q = normalize(query.trim())
    if (!q) return options
    return options.filter((o) => normalize(o.label).includes(q))
  }, [options, query])

  const selectedOptions = selectedValues
    .map((v) => options.find((o) => o.value === v))
    .filter((o): o is Option<V> => Boolean(o))

  // ---------- open / close ----------
  const open = React.useCallback((startAt: "selected" | "first" | "last" = "selected") => {
    if (disabled) return
    setQuery("")
    const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0)
    let index = -1
    if (startAt === "selected") index = options.findIndex((o) => selectedValues.includes(o.value) && !o.disabled)
    if (index < 0) index = startAt === "last" ? enabled[enabled.length - 1] ?? -1 : enabled[0] ?? -1
    setActiveIndex(index)
    setIsOpen(true)
  }, [disabled, options, selectedValues])

  const close = React.useCallback((focusTrigger = true) => {
    setIsOpen(false)
    setQuery("")
    if (focusTrigger) triggerRef.current?.focus()
  }, [])

  // ---------- positioning (portal, flips above when there is no room below) ----------
  const updatePosition = React.useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const gap = 6
    const margin = 12
    const spaceBelow = window.innerHeight - rect.bottom - gap - margin
    const spaceAbove = rect.top - gap - margin
    const desired = 320
    const placement = spaceBelow < Math.min(desired, 200) && spaceAbove > spaceBelow ? "top" : "bottom"
    const maxHeight = Math.max(120, Math.min(desired, placement === "bottom" ? spaceBelow : spaceAbove))
    const width = Math.max(rect.width, 180)
    const left = Math.min(Math.max(margin, rect.left), window.innerWidth - width - margin)
    setPosition({
      top: placement === "bottom" ? rect.bottom + gap : rect.top - gap,
      left,
      width,
      maxHeight,
      placement,
    })
  }, [])

  React.useLayoutEffect(() => {
    if (!isOpen) return
    updatePosition()
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
    }
  }, [isOpen, updatePosition])

  // Close on outside pointer down
  React.useEffect(() => {
    if (!isOpen) return
    const handle = (event: PointerEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      close(false)
    }
    document.addEventListener("pointerdown", handle)
    return () => document.removeEventListener("pointerdown", handle)
  }, [isOpen, close])

  // Focus the search box when the menu opens
  React.useEffect(() => {
    if (isOpen && searchable) searchRef.current?.focus({ preventScroll: true })
  }, [isOpen, searchable])

  // Keep the active option in view
  React.useEffect(() => {
    if (!isOpen || activeIndex < 0) return
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    el?.scrollIntoView({ block: "nearest" })
  }, [isOpen, activeIndex])

  const handleQueryChange = (next: string) => {
    setQuery(next)
    // Highlight the first enabled match while typing
    const q = normalize(next.trim())
    const matches = q ? options.filter((o) => normalize(o.label).includes(q)) : options
    setActiveIndex(matches.findIndex((o) => !o.disabled))
  }

  // ---------- selection ----------
  const selectOption = (option: Option<V>) => {
    if (option.disabled) return
    if (props.multiple) {
      const current = props.value ?? []
      const next = current.includes(option.value)
        ? current.filter((v) => v !== option.value)
        : [...current, option.value]
      props.onChange?.(next)
    } else {
      props.onChange?.(option.value)
      close()
    }
  }

  const clear = (event: React.MouseEvent | React.KeyboardEvent) => {
    event.stopPropagation()
    event.preventDefault()
    if (props.multiple) props.onChange?.([])
    else props.onChange?.("" as V)
    triggerRef.current?.focus()
  }

  const removeValue = (event: React.MouseEvent, value: V) => {
    event.stopPropagation()
    event.preventDefault()
    if (props.multiple) props.onChange?.((props.value ?? []).filter((v) => v !== value))
  }

  // ---------- keyboard ----------
  const move = (delta: 1 | -1) => {
    if (filtered.length === 0) return
    let i = activeIndex
    for (let step = 0; step < filtered.length; step++) {
      i = (i + delta + filtered.length) % filtered.length
      if (!filtered[i].disabled) break
    }
    setActiveIndex(i)
  }

  const edge = (which: "first" | "last") => {
    const indexes = filtered.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0)
    setActiveIndex((which === "first" ? indexes[0] : indexes[indexes.length - 1]) ?? -1)
  }

  const runTypeahead = (char: string) => {
    window.clearTimeout(typeahead.current.timer)
    typeahead.current.text += normalize(char)
    typeahead.current.timer = window.setTimeout(() => { typeahead.current.text = "" }, 600)
    const text = typeahead.current.text
    const index = filtered.findIndex((o) => !o.disabled && normalize(o.label).startsWith(text))
    if (index < 0) return
    if (isOpen) setActiveIndex(index)
    else if (!props.multiple) props.onChange?.(filtered[index].value)
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return
    const { key } = event

    if (!isOpen) {
      if (key === "ArrowDown" || key === "Enter" || key === " ") { event.preventDefault(); open("selected") }
      else if (key === "ArrowUp") { event.preventDefault(); open("last") }
      else if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) runTypeahead(key)
      return
    }

    switch (key) {
      case "ArrowDown": event.preventDefault(); move(1); break
      case "ArrowUp": event.preventDefault(); move(-1); break
      case "Home": event.preventDefault(); edge("first"); break
      case "End": event.preventDefault(); edge("last"); break
      case "Enter": {
        event.preventDefault()
        const option = filtered[activeIndex]
        if (option) selectOption(option)
        break
      }
      case " ":
        if (searchable && event.target === searchRef.current) break
        event.preventDefault()
        if (filtered[activeIndex]) selectOption(filtered[activeIndex])
        break
      case "Escape": event.preventDefault(); event.stopPropagation(); close(); break
      case "Tab": close(false); break
      default:
        if (!searchable && key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) runTypeahead(key)
    }
  }

  // ---------- render ----------
  const activeId = isOpen && activeIndex >= 0 && filtered[activeIndex] ? `${triggerId}-opt-${activeIndex}` : undefined
  const hasValue = selectedOptions.length > 0

  const display = () => {
    if (multiple && hasValue) {
      return (
        <span className="flex flex-wrap gap-1">
          {selectedOptions.map((opt) => (
            <span key={opt.value} className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-1.5 py-0.5 text-xs font-bold text-vf-blue">
              {opt.label}
              <span
                role="button"
                aria-label={`Bỏ chọn ${opt.label}`}
                className="rounded hover:bg-blue-100"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => removeValue(e, opt.value)}
              >
                <X className="size-3" aria-hidden="true" />
              </span>
            </span>
          ))}
        </span>
      )
    }
    if (!multiple && hasValue) return <span className="block truncate">{selectedOptions[0].label}</span>
    return <span className="block truncate font-normal text-slate-400">{placeholder}</span>
  }

  const menu = isOpen && position && typeof document !== "undefined" && createPortal(
    <div
      ref={menuRef}
      style={{
        position: "fixed",
        left: position.left,
        width: position.width,
        maxHeight: position.maxHeight,
        ...(position.placement === "bottom" ? { top: position.top } : { bottom: window.innerHeight - position.top }),
      }}
      className="z-[1000] flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
      onKeyDown={handleKeyDown}
    >
      {searchable && (
        <div className="flex items-center gap-2 border-b border-slate-100 px-3">
          <Search className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={searchPlaceholder}
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            className="h-10 w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>
      )}
      <ul
        ref={listRef}
        id={listboxId}
        role="listbox"
        aria-multiselectable={multiple || undefined}
        aria-labelledby={props["aria-labelledby"]}
        aria-label={props["aria-label"]}
        className="flex-1 overflow-y-auto overscroll-contain p-1"
      >
        {filtered.length === 0 ? (
          <li className="px-3 py-2.5 text-sm text-slate-500">{query ? "Không tìm thấy kết quả" : emptyText}</li>
        ) : (
          filtered.map((option, index) => {
            const isSelected = selectedValues.includes(option.value)
            const isActive = index === activeIndex
            return (
              <li
                key={option.value}
                id={`${triggerId}-opt-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                onPointerMove={() => !option.disabled && activeIndex !== index && setActiveIndex(index)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => selectOption(option)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 select-none",
                  isActive && "bg-slate-100",
                  isSelected && "font-bold text-vf-blue",
                  option.disabled && "cursor-not-allowed opacity-40",
                )}
              >
                {multiple && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded border",
                      isSelected ? "border-vf-blue bg-vf-blue text-white" : "border-slate-300 bg-white",
                    )}
                  >
                    {isSelected && <Check className="size-3" strokeWidth={3} />}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{option.label}</span>
                  {option.description && <span className="block truncate text-xs font-normal text-slate-500">{option.description}</span>}
                </span>
                {!multiple && isSelected && <Check className="size-4 shrink-0" aria-hidden="true" />}
              </li>
            )
          })
        )}
      </ul>
    </div>,
    document.body,
  )

  return (
    <div className={cn("relative w-full", className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={searchable ? undefined : activeId}
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"]}
        aria-describedby={props["aria-describedby"]}
        aria-invalid={props["aria-invalid"] ?? (error || undefined)}
        aria-required={required || undefined}
        data-field={props["data-field"]}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleKeyDown}
        onBlur={onBlur}
        className={cn(
          "flex w-full items-center gap-2 border bg-white text-left font-semibold text-slate-800 outline-none transition",
          "hover:border-slate-300 focus-visible:border-vf-blue focus-visible:ring-4 focus-visible:ring-blue-100",
          sizeClasses[size],
          error ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-100" : "border-slate-200",
          isOpen && !error && "border-vf-blue ring-4 ring-blue-100",
          disabled && "cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-200",
          triggerClassName,
        )}
      >
        {prefix && <span className="shrink-0 text-xs font-bold text-slate-500">{prefix}</span>}
        <span className="min-w-0 flex-1">{display()}</span>
        {clearable && hasValue && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            aria-label="Xóa lựa chọn"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={clear}
            className="flex size-6 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-3.5" aria-hidden="true" />
          </span>
        )}
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 shrink-0 text-slate-400 transition-transform duration-150", isOpen && "rotate-180 text-vf-blue")}
        />
      </button>

      {/* Native form integration: submit value + browser "required" validation */}
      {(name || required) && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          required={required}
          value={selectedValues.join(",")}
          onChange={() => {}}
          onFocus={() => triggerRef.current?.focus()}
          className="pointer-events-none absolute bottom-0 left-4 h-px w-px opacity-0"
        />
      )}

      {menu}
    </div>
  )
}
