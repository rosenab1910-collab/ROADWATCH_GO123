'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type SearchBarProps = {
  query: string;
  setQuery: (value: string) => void;
  suggestions: string[];
  onSubmit?: (value: string) => void;
  placeholder?: string;
  className?: string;
};

export default function SearchBar({
  query,
  setQuery,
  suggestions,
  onSubmit,
  placeholder = 'Search by road name, district, or location',
  className = '',
}: SearchBarProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [open, setOpen] = useState(false);

  const filteredSuggestions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const uniqueSuggestions = Array.from(new Set(suggestions)).slice(0, 8);

    if (!normalizedQuery) {
      return uniqueSuggestions;
    }

    return uniqueSuggestions.filter((suggestion) => suggestion.toLowerCase().includes(normalizedQuery));
  }, [query, suggestions]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const selectSuggestion = (value: string) => {
    setQuery(value);
    setOpen(false);
    setActiveIndex(-1);
    onSubmit?.(value);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => Math.min(current + 1, filteredSuggestions.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (open && activeIndex >= 0 && filteredSuggestions[activeIndex]) {
        selectSuggestion(filteredSuggestions[activeIndex]);
      } else {
        onSubmit?.(query);
        setOpen(false);
      }
    }
  };

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`}>
      <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/10 px-4 py-3 shadow-[0_20px_80px_rgba(0,0,0,0.25)] backdrop-blur-xl transition-all focus-within:border-cyan-400/40 focus-within:bg-white/15">
        <Search className="h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          type="text"
          placeholder={placeholder}
          aria-label="Search roads or locations"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="roadwatch-search-suggestions"
          className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none sm:text-base"
        />
        <button
          type="button"
          onClick={() => {
            onSubmit?.(query);
            setOpen(false);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 text-sm font-medium text-cyan-100 transition hover:border-cyan-300/50 hover:bg-cyan-400/20 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
          Search
        </button>
      </div>

      <AnimatePresence>
        {open && filteredSuggestions.length > 0 ? (
          <motion.div
            key="suggestions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 top-full z-20 mt-3 overflow-hidden rounded-3xl border border-white/10 bg-slate-950/95 shadow-[0_30px_90px_rgba(0,0,0,0.45)] backdrop-blur-xl"
          >
            <div className="border-b border-white/10 px-4 py-3 text-xs uppercase tracking-[0.3em] text-slate-400">
              Instant suggestions
            </div>
            <ul id="roadwatch-search-suggestions" role="listbox" className="max-h-72 overflow-auto py-2">
              {filteredSuggestions.map((suggestion, index) => {
                const active = index === activeIndex;
                return (
                  <li key={suggestion} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectSuggestion(suggestion)}
                      className={`flex w-full items-center justify-between px-4 py-3 text-left transition ${
                        active ? 'bg-cyan-400/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="line-clamp-1">{suggestion}</span>
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.25em] text-slate-500">
                        Go
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}