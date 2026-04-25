import { Children, isValidElement, useCallback, useContext, useMemo, useState } from 'react';
import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons';

import { CleanupPatternContext, strToCleanupPattern } from 'domains/scrobbleAlbum/CleanupContext';

import { TrackItem } from './TrackItem';

import type { ChangeEventHandler, ReactNode } from 'react';
import type { Track, TrackID } from 'utils/types/track';

interface TrackListProps {
  title?: ReactNode;
  tracks: Track[];
  selected?: Set<TrackID>;
  onSelect?: (id: TrackID, newValue: boolean, shiftKey: boolean) => void;
  /** Defaults to auto (hidden when every track shares the same artist) */
  hideArtist?: boolean;
  empty?: ReactNode;
  children?: ReactNode;
}

interface DiscGroup {
  key: string;
  number?: string | number;
  title?: string;
  tracks: Track[];
}

function Toolbar({ children }: { children?: ReactNode }) {
  return <div className="flex items-center gap-2">{children}</div>;
}

function Filter() {
  const [showForm, setFormVisible] = useState(false);
  const { setCleanupPattern } = useContext(CleanupPatternContext);
  const [value, setValue] = useState('');

  const handleCleanupPatternChange = useCallback<ChangeEventHandler<HTMLInputElement>>(
    (event) => {
      const { value } = event.target;
      setValue(value);
      setCleanupPattern(strToCleanupPattern(value));
    },
    [setCleanupPattern]
  );

  return (
    <div className="flex flex-row-reverse items-center">
      <FontAwesomeIcon
        icon={faFilter}
        className="text-base-content/60 cursor-pointer"
        onClick={() => setFormVisible(!showForm)}
      />
      {showForm && (
        <div className="me-2 flex flex-row items-center">
          <label htmlFor="trackListCleanupPattern">
            <Trans i18nKey="filter" />:
          </label>
          <input
            className="input input-sm input-bordered ms-2"
            id="trackListCleanupPattern"
            onChange={handleCleanupPatternChange}
            value={value}
          />
        </div>
      )}
    </div>
  );
}

export function TrackList({ title, tracks, selected, onSelect, hideArtist, empty, children }: TrackListProps) {
  const { cleanupPattern } = useContext(CleanupPatternContext);

  const autoHideArtist = useMemo(() => {
    if (tracks.length === 0) return false;
    const firstArtist = tracks[0].artist;
    return tracks.every((track) => track.artist === firstArtist);
  }, [tracks]);
  const shouldHideArtist = hideArtist ?? autoHideArtist;

  const discGroups = useMemo<DiscGroup[]>(() => {
    const order: string[] = [];
    const groups = new Map<string, DiscGroup>();

    for (const track of tracks) {
      const number = track.disc?.number;
      const key = number === undefined ? '__none__' : String(number);

      if (!groups.has(key)) {
        groups.set(key, { key, number, title: track.disc?.title, tracks: [] });
        order.push(key);
      }
      groups.get(key)!.tracks.push(track);
    }

    return order.map((key) => groups.get(key)!);
  }, [tracks]);
  const multiDisc = discGroups.length > 1;

  // Extract the Toolbar slot from children; ignore anything else.
  let toolbar: ReactNode = null;
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === Toolbar) {
      toolbar = child;
    }
  });

  if (tracks.length === 0) {
    return empty;
  }

  const showHeader = !!title || !!toolbar;

  return (
    <div className="rounded-box border border-base-content/[0.07] bg-base-200 overflow-hidden">
      {showHeader && (
        <div className="flex items-center justify-between gap-4 px-4 py-3.5 border-b border-base-content/[0.07]">
          <span className="text-base font-medium text-base-content">{title}</span>
          {toolbar}
        </div>
      )}

      {discGroups.map((disc) => (
        <section key={disc.key}>
          {multiDisc && disc.number !== undefined && (
            <div className="px-3 py-1.5 border-b border-base-content/[0.07] bg-base-300">
              <span className="text-[10px] font-medium tracking-widest uppercase text-base-content/30">
                <Trans i18nKey="disc">Disc</Trans> {disc.number}
                {disc.title && ` - ${disc.title}`}
              </span>
            </div>
          )}
          {disc.tracks.map((track) => (
            <TrackItem
              key={track.id}
              track={track}
              selected={selected?.has(track.id)}
              onSelect={onSelect}
              hideArtist={shouldHideArtist}
              cleanupPattern={cleanupPattern ?? undefined}
            />
          ))}
        </section>
      ))}
    </div>
  );
}

TrackList.Toolbar = Toolbar;
TrackList.Filter = Filter;
TrackList.Item = TrackItem;
