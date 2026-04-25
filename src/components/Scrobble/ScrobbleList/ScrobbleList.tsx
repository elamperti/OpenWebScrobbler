import Spinner from 'components/Spinner';

import { ScrobbleItem } from './ScrobbleItem';

import type { ReactNode } from 'react';
import type { Scrobble } from 'utils/types/scrobble';

interface ScrobbleListBaseProps {
  scrobbles?: Scrobble[];
  loading?: boolean;
  hideArtist?: boolean;
  cleanupPattern?: RegExp;
  analyticsEvent?: string;
  /** Rendered in place of the list when there are no scrobbles */
  empty?: ReactNode;
}

interface ScrobbleListButtonProps extends ScrobbleListBaseProps {
  variant: 'button';
  /** Disable every scrobble button (e.g. while a captcha token isn't ready) */
  disabled?: boolean;
}

interface ScrobbleListMenuProps extends ScrobbleListBaseProps {
  variant: 'menu';
  onClone?: (scrobble: Scrobble) => void;
  keepScrobbleTimestamp?: boolean;
}

type ScrobbleListProps = ScrobbleListButtonProps | ScrobbleListMenuProps;

export function ScrobbleList(props: ScrobbleListProps) {
  const { scrobbles = [], loading = false, hideArtist, cleanupPattern, analyticsEvent, empty } = props;

  if (loading) {
    return <Spinner />;
  }

  if (scrobbles.length === 0) {
    return <>{empty}</>;
  }

  return (
    <div className="ScrobbleList rounded-box border border-base-content/[0.07] bg-base-200 overflow-hidden">
      {scrobbles.map((scrobble, index) => {
        const key = scrobble.scrobbleUUID || scrobble.id || index;

        return props.variant === 'button' ? (
          <ScrobbleItem
            key={key}
            variant="button"
            scrobble={scrobble}
            hideArtist={hideArtist}
            cleanupPattern={cleanupPattern}
            analyticsEvent={analyticsEvent}
            disabled={props.disabled}
          />
        ) : (
          <ScrobbleItem
            key={key}
            variant="menu"
            scrobble={scrobble}
            hideArtist={hideArtist}
            cleanupPattern={cleanupPattern}
            analyticsEvent={analyticsEvent}
            onClone={props.onClone}
            keepScrobbleTimestamp={props.keepScrobbleTimestamp}
          />
        );
      })}
    </div>
  );
}
