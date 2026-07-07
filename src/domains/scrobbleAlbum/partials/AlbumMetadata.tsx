import { useMemo } from 'react';
import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLastfm } from '@fortawesome/free-brands-svg-icons';
import { faClock } from '@fortawesome/free-regular-svg-icons';
import { faRecordVinyl } from '@fortawesome/free-solid-svg-icons';

import AlbumCard from 'components/AlbumCard';
import EditableText from 'components/EditableText';
import { useAlbumMutation } from 'hooks/useAlbumMutation';
import { formatDuration } from 'utils/datetime';

import { PROVIDER_LASTFM, PROVIDER_NAME } from 'Constants';

import type { ReactNode } from 'react';
import type { Album } from 'utils/types/album';
import type { Track } from 'utils/types/track';

const SOURCE_ICON = {
  [PROVIDER_LASTFM]: faLastfm,
};

export function AlbumMetadata({
  albumInfo,
  children,
  isLoading = false,
  tracks,
}: {
  albumInfo: Album | null;
  children: ReactNode;
  isLoading?: boolean;
  tracks: Track[];
}) {
  const trackCount = tracks?.length ?? null;
  const hasTracks = trackCount > 0;
  const totalDuration = useMemo(
    () => (!hasTracks ? 0 : tracks.reduce((sum, t) => sum + (t.duration || 0), 0)),
    [tracks, hasTracks]
  );
  const mutateAlbum = useAlbumMutation(albumInfo?.queryKey);

  const sourceLabel = albumInfo?.source ? PROVIDER_NAME[albumInfo.source] : null;

  const editAlbumTitle = (newAlbumTitle: string) => {
    mutateAlbum({
      info: {
        name: newAlbumTitle,
      },
    });
  };

  const editAlbumArtist = (newArtist: string) => {
    mutateAlbum({
      info: {
        artist: newArtist,
      },
    });
  };

  return (
    <div className="relative flex gap-4 my-2 rounded-box border border-base-content/7 bg-base-200/60 p-4">
      {sourceLabel && (
        <div
          title={`Data source: ${sourceLabel}`}
          className="absolute right-3 top-3 flex select-none items-center gap-1.5 rounded-full border border-base-content/13 bg-base-300 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-base-content/60"
        >
          <FontAwesomeIcon icon={SOURCE_ICON[albumInfo.source] ?? faRecordVinyl} className="opacity-80" />
          <span>{sourceLabel}</span>
        </div>
      )}

      <div className="w-1/4">
        {isLoading ? (
          <div className="skeleton aspect-square w-full rounded-box" />
        ) : (
          <AlbumCard background={albumInfo.cover} sizes={albumInfo.coverSizes} />
        )}
      </div>
      <div className="w-3/4 flex flex-col">
        <div className="flex-1">
          <h3 className="text-xl font-medium mb-0">
            {isLoading ? (
              <span className="inline-block skeleton w-60">&nbsp;</span>
            ) : (
              <>
                {/* <span className="text-base-content/60">No data available</span> */}
                <EditableText value={albumInfo.name} onEdit={editAlbumTitle} disabled={!hasTracks} />
              </>
            )}
          </h3>
          <div className="mt-1 text-base-content/60">
            {isLoading ? (
              <span className="inline-block skeleton w-40">&nbsp;</span>
            ) : (
              <EditableText value={albumInfo.artist} onEdit={editAlbumArtist} disabled={!hasTracks} />
            )}
          </div>

          {albumInfo?.name && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-base-content/60">
              {!hasTracks ? (
                <span>
                  <Trans i18nKey="empty">Empty</Trans>
                </span>
              ) : (
                <>
                  {albumInfo.releasedate && <span>{albumInfo.releasedate}</span>}

                  {trackCount != null && (
                    <span>
                      <Trans i18nKey="track" count={trackCount}>
                        tracks
                      </Trans>
                    </span>
                  )}

                  <span>
                    <FontAwesomeIcon icon={faClock} className="me-1 text-base-content/30 text-sm" />
                    {totalDuration ? formatDuration(totalDuration) : <Trans i18nKey="unknown">Unknown</Trans>}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
