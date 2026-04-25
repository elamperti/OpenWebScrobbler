import { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';

import { Button } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';

import type { ChangeEvent, MouseEventHandler, ReactNode } from 'react';

// ToDo: check and fix any double-renders on change/validation

type SearchFormProps = {
  ariaLabel: string;
  autocomplete?: 'off' | 'on';
  searchOptions?: ReactNode;
  searchCopy: string;
  feedbackMessageKey?: string;
  id: string;
  onSearch: (query: string) => void;
  maxLength?: number | null;
  readOnly?: boolean;
  size?: 'lg' | 'sm';
  validator?: (query: string) => boolean;
  value?: string;
};

export default function SearchForm({
  ariaLabel,
  autocomplete,
  searchOptions,
  searchCopy,
  feedbackMessageKey = '',
  id,
  maxLength = null,
  onSearch,
  readOnly,
  size = 'lg',
  value: initialValue = '',
  validator,
}: SearchFormProps) {
  const [query, setQuery] = useState(initialValue || '');
  const [menuOpen, setMenuOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isValid = validator ? validator(query.trim()) : true;

  useEffect(() => {
    if (searchInput) {
      searchInput.current.focus();
      searchInput.current.setSelectionRange(0, searchInput.current.value.length);
    }
  }, [searchInput]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [menuOpen]);

  const updateQuery = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const callOnSearch = () => {
    onSearch(query);
  };

  const catchEnter = (event) => {
    if (event.keyCode === 13 && isValid) {
      callOnSearch();
    }
  };

  // This is needed to prevent the "invalid" state from showing on first render
  const inputIsInvalid = query.length > 1 && !isValid;
  const disableSearch = !isValid || query.length < 1;

  const searchButton = (
    <Button
      fullWidth
      size={size}
      color="primary"
      onClick={callOnSearch as MouseEventHandler<HTMLButtonElement>}
      disabled={disableSearch}
      data-cy="SearchForm-submit"
      className={searchOptions ? 'join-item' : ''}
    >
      {searchCopy}
    </Button>
  );

  return (
    <div>
      <div className="flex flex-wrap gap-3 mt-2">
        <div className="w-full sm:flex-1">
          <div className="form-control w-full">
            <label htmlFor={id} className="sr-only">
              {ariaLabel}
            </label>
            <input
              type="text"
              name={id}
              id={id}
              ref={searchInput}
              className={`input input-bordered w-full ${size === 'sm' ? 'input-sm' : ''} ${inputIsInvalid ? 'input-error' : ''}`}
              value={query}
              aria-invalid={inputIsInvalid}
              autoComplete={autocomplete || 'on'}
              readOnly={readOnly}
              onKeyDown={catchEnter}
              onChange={updateQuery}
              maxLength={maxLength || undefined}
              data-cy="SearchForm-input"
            />
            {inputIsInvalid && (
              <div className="text-error text-sm mt-1" data-cy="SongForm-invalid-feedback">
                {feedbackMessageKey ? <Trans i18nKey={feedbackMessageKey} /> : 'Unknown error'}
              </div>
            )}
          </div>
        </div>
        <div className="flex w-full justify-end sm:w-auto">
          {!searchOptions && searchButton}
          {searchOptions && (
            <div className="relative" ref={menuRef} data-cy="SearchForm-dropdown">
              <div className="join">
                {searchButton}
                <Button
                  size={size}
                  color="primary"
                  className="join-item rounded-s-none border-s-1 border-s-black/30"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  data-cy="SearchForm-dropdown-toggle"
                >
                  <FontAwesomeIcon icon={faChevronDown} />
                </Button>
              </div>
              {menuOpen && (
                <ul
                  className="menu bg-base-200 rounded-box absolute inset-e-0 z-1 mt-1 w-52 p-2 shadow"
                  onClick={() => setMenuOpen(false)}
                  data-cy="SearchForm-dropdown-menu"
                >
                  {searchOptions}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
