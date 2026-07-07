import { Fragment } from 'react';

import { ScrobbleButton, ScrobbleContextMenu, ScrobbleStatusIcon, useScrobbleAgain } from 'components/Scrobble/atoms';
import { breakStringUsingPattern } from 'domains/scrobbleAlbum/CleanupContext';
import { useSettings } from 'hooks/useSettings';
import { formatScrobbleTimestamp } from 'utils/datetime';
import { properCase } from 'utils/string';

import type { Scrobble } from 'utils/types/scrobble';

import './ScrobbleItem.css';

interface ScrobbleItemBaseProps {
  scrobble: Scrobble;
  hideArtist?: boolean;
  cleanupPattern?: RegExp;
  analyticsEvent?: string;
}

interface ScrobbleItemButtonProps extends ScrobbleItemBaseProps {
  variant: 'button';
  /** Disable the scrobble button (e.g. while a captcha token isn't ready) */
  disabled?: boolean;
}

interface ScrobbleItemMenuProps extends ScrobbleItemBaseProps {
  variant: 'menu';
  /** Enables the "Copy to editor" action in the context menu */
  onClone?: (scrobble: Scrobble) => void;
  /** Keep the original timestamp when cloning to the editor (defaults to true) */
  keepScrobbleTimestamp?: boolean;
}

type ScrobbleItemProps = ScrobbleItemButtonProps | ScrobbleItemMenuProps;

const strikethroughMatch = (text: string, pattern: RegExp) =>
  breakStringUsingPattern(text, pattern).map(({ value, isMatch }, index) => (
    <Fragment key={index}>{!isMatch ? value : <del>{value}</del>}</Fragment>
  ));

function MenuActions({
  scrobble,
  cleanupPattern,
  analyticsEvent,
  onClone,
  keepScrobbleTimestamp,
}: {
  scrobble: Scrobble;
  cleanupPattern?: RegExp;
  analyticsEvent?: string;
  onClone?: (scrobble: Scrobble) => void;
  keepScrobbleTimestamp: boolean;
}) {
  const scrobbleAgain = useScrobbleAgain(scrobble, false, analyticsEvent, cleanupPattern);

  return (
    <>
      <ScrobbleStatusIcon status={scrobble.status} />
      <ScrobbleContextMenu
        scrobble={scrobble}
        scrobbleAgain={scrobbleAgain}
        onScrobble={onClone}
        keepScrobbleTimestamp={keepScrobbleTimestamp}
      />
    </>
  );
}

export function ScrobbleItem(props: ScrobbleItemProps) {
  const { scrobble, hideArtist = false, cleanupPattern, analyticsEvent } = props;
  const { settings } = useSettings();

  const properTitle = properCase(scrobble.title, true);
  const formattedTitle = cleanupPattern ? strikethroughMatch(properTitle, cleanupPattern) : properTitle;

  return (
    <div
      className="ScrobbleItem group flex items-center gap-3 px-3 min-h-10 border-b border-base-content/5 hover:bg-base-content/5 transition-colors"
      data-cy="ScrobbleItem"
    >
      <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5 py-1">
        <span className="text-sm text-base-content truncate leading-snug">{formattedTitle}</span>
        {!hideArtist && (
          <span className="text-xs text-base-content/60 truncate leading-snug">{properCase(scrobble.artist)}</span>
        )}
      </div>

      {scrobble.timestamp && (
        <span className="font-mono text-xs text-base-content/30 shrink-0 tabular-nums">
          {formatScrobbleTimestamp(scrobble.timestamp, !!settings?.use12Hours)}
        </span>
      )}

      <div className="shrink-0 flex items-center gap-2">
        {props.variant === 'button' ? (
          <ScrobbleButton
            scrobble={scrobble}
            analyticsEvent={analyticsEvent}
            cleanupPattern={cleanupPattern}
            disabled={props.disabled}
          />
        ) : (
          <MenuActions
            scrobble={scrobble}
            cleanupPattern={cleanupPattern}
            analyticsEvent={analyticsEvent}
            onClone={props.onClone}
            keepScrobbleTimestamp={props.keepScrobbleTimestamp ?? true}
          />
        )}
      </div>
    </div>
  );
}
