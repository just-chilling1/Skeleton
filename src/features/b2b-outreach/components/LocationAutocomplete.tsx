"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { MapPin } from "lucide-react";

interface Suggestion {
  label: string;
  type: string;
}

export function LocationAutocomplete({
  value,
  onChange,
  placeholder = "City, state, or country",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipFetchRef = useRef(false);

  useEffect(() => {
    if (skipFetchRef.current) {
      skipFetchRef.current = false;
      return;
    }
    if (requestRef.current) clearTimeout(requestRef.current);
    if (value.trim().length < 2) {
      requestRef.current = setTimeout(() => {
        setSuggestions([]);
        setOpen(false);
      }, 0);
      return;
    }
    requestRef.current = setTimeout(() => {
      void fetch(`/api/locations/autocomplete?q=${encodeURIComponent(value.trim())}`)
        .then((response) => response.json() as Promise<{ suggestions?: Suggestion[] }>)
        .then((data) => {
          const next = data.suggestions ?? [];
          setSuggestions(next);
          setOpen(next.length > 0);
          setHighlighted(-1);
        })
        .catch(() => undefined);
    }, 250);
    return () => {
      if (requestRef.current) clearTimeout(requestRef.current);
    };
  }, [value]);

  useEffect(() => {
    const onOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const pick = (suggestion: Suggestion) => {
    skipFetchRef.current = true;
    onChange(suggestion.label);
    setOpen(false);
    setSuggestions([]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === "Enter" && highlighted >= 0) {
      event.preventDefault();
      pick(suggestions[highlighted]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
        className="input-base w-full"
      />
      {open ? (
        <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-lg border border-border-dim bg-panel shadow-xl">
          {suggestions.map((suggestion, index) => (
            <li key={suggestion.label}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(suggestion)}
                onMouseEnter={() => setHighlighted(index)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm ${
                  highlighted === index ? "bg-brand-tint text-text-primary" : "text-text-secondary hover:bg-white/5"
                }`}
              >
                <MapPin size={14} className="shrink-0 text-accent" />
                <span className="flex-1 truncate">{suggestion.label}</span>
                <span className="text-[10px] uppercase text-text-muted">{suggestion.type}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
