'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useId, useRef, useState } from 'react';

import type { SearchEntry } from '@/lib/search';
import { search } from './searchApi';
import './SearchBar.css';

/** Wait this long after the last keystroke before asking the API */
const DEBOUNCE_MS = 200;

/**
 * Search field in the header: finds guides, API categories, endpoints and FAQ questions
 * (every word typed has to match, filtered by Payload's API) and lists them below the field.
 * Arrow keys pick a result, Enter opens it, Escape clears the field.
 */
export function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const showPanel = open && query.trim() !== '';

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      setFailed(false);
      return;
    }

    // A newer query cancels the request for the previous one
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        setResults(await search(query, controller.signal));
        setActive(0);
        setFailed(false);
      } catch {
        if (controller.signal.aborted) {
          return;
        }
        setResults([]);
        setFailed(true);
      }
      setLoading(false);
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setActive(0);
    setOpen(true);
  }

  function close() {
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      if (query) {
        setQuery('');
      } else {
        inputRef.current?.blur();
      }
      return;
    }
    if (!results.length) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((current) => (current + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => (current - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      // A click on the link, so #links on the current page are handled like any other (HashTarget)
      listRef.current?.querySelectorAll('a')[active]?.click();
    }
  }

  function status() {
    if (failed) {
      return 'Sökningen misslyckades. Försök igen.';
    }
    // Earlier results stay while the next ones load, so the list doesn't flicker
    if (loading && !results.length) {
      return 'Söker…';
    }
    if (!results.length) {
      return `Inga träffar för "${query.trim()}".`;
    }
    return null;
  }

  const message = showPanel ? status() : null;

  return (
    <div className="search-bar" role="search">
      <Search aria-hidden className="search-bar-icon" size={18} />
      <input
        aria-activedescendant={showPanel && results.length ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={showPanel && results.length > 0}
        aria-label="Sök i dokumentationen"
        className="search-bar-input"
        onBlur={() => setOpen(false)}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Sök i dokumentationen"
        ref={inputRef}
        role="combobox"
        type="search"
        value={query}
      />

      {showPanel && (
        <div className="search-bar-panel">
          {message ? (
            <p aria-live="polite" className="search-bar-message">
              {message}
            </p>
          ) : (
            <ul
              className="search-bar-results"
              id={listId}
              // Keeps focus in the field, so it doesn't close before the click lands
              onMouseDown={(event) => event.preventDefault()}
              ref={listRef}
              role="listbox"
            >
              {results.map((result, i) => (
                <li
                  aria-selected={i === active}
                  id={`${listId}-${i}`}
                  key={result.href}
                  onMouseEnter={() => setActive(i)}
                  role="option"
                >
                  <Link className="search-bar-result" href={result.href} onClick={close} tabIndex={-1}>
                    <span className="search-bar-result-type" data-kind={result.kind}>{result.type}</span>
                    <span className="search-bar-result-text">
                      <span className="search-bar-result-title">{result.title}</span>
                      {result.description && (
                        <span className="search-bar-result-description">{result.description}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}