import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { Check, Search, X } from "lucide-react";
import type { SchoolOut } from "@/api/types";
import { useAllSchools } from "@/features/schools/hooks";
import { cn } from "@/lib/utils";

/**
 * Type-to-search over all schools. `onTextChange` fires on every keystroke (for partial
 * search), `onSelect` when the user picks a school from the list.
 */
export function SchoolCombobox({ value, onTextChange, onSelect, label = "School", placeholder = "Search schools…", inputId, describedBy, invalid, hideLabel }: {
  value: string;
  onTextChange?: (text: string) => void;
  onSelect: (school: SchoolOut | null) => void;
  label?: string;
  placeholder?: string;
  inputId?: string;
  describedBy?: string;
  invalid?: boolean;
  hideLabel?: boolean;
}) {
  const generated = useId();
  const id = inputId ?? generated;
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const { data: schools = [], isLoading } = useAllSchools();

  const matches = useMemo(() => {
    const q = value.trim().toLowerCase();
    const list = q ? schools.filter((s) => s.name.toLowerCase().includes(q) || s.location?.toLowerCase().includes(q)) : schools;
    return list.slice(0, 8);
  }, [schools, value]);

  function pick(s: SchoolOut) {
    onSelect(s);
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && open && matches[active]) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      {!hideLabel && !inputId && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
          {label}
        </label>
      )}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id={id}
          role="combobox"
          aria-label={hideLabel ? label : undefined}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && matches[active] ? `${listId}-${matches[active].id}` : undefined}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            onTextChange?.(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          className="h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-9 text-fg placeholder:text-muted/70 focus:border-ring focus:outline-none aria-[invalid=true]:border-danger"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear school"
            onClick={() => {
              onTextChange?.("");
              onSelect(null);
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {open && (
        <ul id={listId} role="listbox" className="absolute z-30 mt-1.5 max-h-72 w-full overflow-auto rounded-xl border border-border bg-surface p-1 shadow-2xl">
          {isLoading && <li className="px-3 py-2 text-sm text-muted">Loading schools…</li>}
          {!isLoading && matches.length === 0 && <li className="px-3 py-2 text-sm text-muted">No schools match “{value}”.</li>}
          {matches.map((s, i) => (
            <li
              key={s.id}
              id={`${listId}-${s.id}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(s)}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm", i === active && "bg-surface-2")}
            >
              <span>
                <span className="font-semibold">{s.name}</span>
                {s.location && <span className="ml-1.5 text-muted">{s.location}</span>}
              </span>
              {s.name === value && <Check className="h-4 w-4 text-primary-ink" aria-hidden />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
