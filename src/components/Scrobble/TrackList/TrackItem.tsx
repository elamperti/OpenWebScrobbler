import { Fragment } from 'react';

import { breakStringUsingPattern } from 'domains/scrobbleAlbum/CleanupContext';
import { useSettings } from 'hooks/useSettings';
import { formatDuration } from 'utils/datetime';
import { properCase } from 'utils/string';

import type { ChangeEvent } from 'react';
import type { Track, TrackID } from 'utils/types/track';

import './TrackItem.css';

interface TrackItemProps {
  track: Track;
  selected?: boolean;
  onSelect?: (id: TrackID, newValue: boolean, shiftKey: boolean) => void;
  hideArtist?: boolean;
  cleanupPattern?: RegExp;
}

const strikethroughMatch = (text: string, pattern: RegExp) =>
  breakStringUsingPattern(text, pattern).map(({ value, isMatch }, index) => (
    <Fragment key={index}>{!isMatch ? value : <del>{value}</del>}</Fragment>
  ));

export function TrackItem({ track, selected = false, onSelect, hideArtist = false, cleanupPattern }: TrackItemProps) {
  const { settings } = useSettings();
  const inputId = `TrackItem-checkbox-${track.id}`;
  const properTitle = properCase(track.title, true);
  const formattedTitle = cleanupPattern ? strikethroughMatch(properTitle, cleanupPattern) : properTitle;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSelect?.(track.id, !selected, (event.nativeEvent as MouseEvent).shiftKey);
  };

  return (
    <div className="TrackItem flex items-center gap-3 px-3 min-h-10 border-b border-base-content/5 hover:bg-base-content/5 transition-colors">
      {onSelect && (
        <input
          type="checkbox"
          className="checkbox checkbox-sm shrink-0"
          checked={selected}
          onChange={handleChange}
          id={inputId}
        />
      )}

      {settings?.showTrackNumbers && (
        <span className="font-mono text-[11px] text-base-content/30 min-w-4 text-right shrink-0 tabular-nums">
          {track.trackNumber}
        </span>
      )}

      <label
        className="flex-1 min-w-0 min-h-10 flex flex-col justify-center gap-0.5 mb-0 cursor-pointer"
        htmlFor={inputId}
      >
        <span className="text-sm text-base-content truncate leading-snug">{formattedTitle}</span>
        {!hideArtist && (
          <span className="text-xs text-base-content/60 truncate leading-snug">{properCase(track.artist)}</span>
        )}
      </label>

      {track.duration > 0 && (
        <span className="font-mono text-xs text-base-content/30 shrink-0 tabular-nums">
          {formatDuration(track.duration)}
        </span>
      )}
    </div>
  );
}
