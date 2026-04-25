import { Suspense, useContext, useMemo, useState } from 'react';
import addSeconds from 'date-fns/addSeconds';
import subSeconds from 'date-fns/subSeconds';
import ReactGA from 'react-ga-neo';
import { Trans, useTranslation } from 'react-i18next';
import lazyWithPreload from 'react-lazy-with-preload';
import { useDispatch } from 'react-redux';

import { Button } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faInfoCircle, faQuestionCircle, faShoppingCart } from '@fortawesome/free-solid-svg-icons';

import { TurnstileWrapper } from 'components/Captcha';
import { TrackList } from 'components/Scrobble/TrackList';
import Spinner from 'components/Spinner';
import { useCaptcha } from 'hooks/useCaptcha';
import { enqueueScrobble } from 'store/actions/scrobbleActions';

import { cleanTitleWithPattern, CleanupPatternContext } from '../CleanupContext';
import { AlbumMetadata } from './AlbumMetadata';
import { EmptyDiscMessage } from './EmptyDiscMessage';

import { DEFAULT_SONG_DURATION, getAmznLink } from 'Constants';

import type { Album } from 'utils/types/album';
import type { Scrobble } from 'utils/types/scrobble';
import type { Track, TrackID } from 'utils/types/track';

const DateTimePicker = lazyWithPreload(() => import('components/DateTimePicker'));

// ToDo: refactor this component completely.
// It's too complex and carries several blocks from old code.
export default function Tracklist({
  albumInfo,
  isLoading = false,
  tracks = [],
}: {
  albumInfo: Album | null;
  isLoading: boolean;
  tracks: Track[];
}) {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const [showTimestampCopy, setShowTimestampCopy] = useState(false);
  const amznLink = useMemo<string>(() => getAmznLink(albumInfo?.artist, albumInfo?.name), [albumInfo]);
  const [canScrobble, setCanScrobble] = useState(true);
  // ToDo: simplify customTimestamp + useCustomTimestamp
  const [customTimestamp, setCustomTimestamp] = useState(new Date());
  const [useCustomTimestamp, setUseCustomTimestamp] = useState(false);
  const [selectedTracks, setSelectedTracks] = useState<Set<TrackID>>(new Set());
  const [lastSelectedTrack, setLastSelectedTrack] = useState(tracks[0]?.id);
  const { cleanupPattern } = useContext(CleanupPatternContext);
  const { getCaptchaToken } = useCaptcha();

  const albumHasTracks = tracks?.length > 0;
  const hasAlbumInfo = !!albumInfo && Object.keys(albumInfo).length > 0;

  const toggleCustomTimestamp = () => {
    if (!useCustomTimestamp) {
      ReactGA.event({
        category: 'Interactions',
        action: 'Use custom timestamp',
        label: 'Album',
      });

      DateTimePicker.preload();
    }
    setUseCustomTimestamp(!useCustomTimestamp);
  };

  const toggleTimestampCopy = () => {
    setShowTimestampCopy(!showTimestampCopy);
  };

  const selectTrack = (trackId: TrackID, newValue: boolean, shiftKey = false) => {
    const newSet = new Set(selectedTracks);
    const currentIndex = tracks.findIndex(({ id }) => id === trackId);

    const toggleTrack = (id: TrackID, selected: boolean) => (selected ? newSet.add(id) : newSet.delete(id));

    if (shiftKey) {
      const anchorIndex = tracks.findIndex(({ id }) => id === lastSelectedTrack);
      const start = Math.min(anchorIndex, currentIndex);
      const end = Math.max(anchorIndex, currentIndex);

      for (let i = start; i <= end; i++) {
        toggleTrack(tracks[i].id, newValue);
      }
    } else {
      toggleTrack(trackId, newValue);
    }

    setLastSelectedTrack(trackId);
    setSelectedTracks(newSet);
  };

  const handleTimestampChange = (newTimestamp: Date) => {
    setCustomTimestamp(newTimestamp);
    setCanScrobble(true);
  };

  const scrobbleSelectedTracks = () => {
    const userHasNotSelectedTracks = selectedTracks.size < 1;
    const timestampCalculationSubstractsTime = !useCustomTimestamp;
    const tracklist = Array.from(tracks) as Scrobble[];
    let rollingTimestamp = useCustomTimestamp ? customTimestamp : new Date();

    if (timestampCalculationSubstractsTime) {
      // When the user specifies a custom timestamp it will be the one of the first track,
      // so we'll be adding track.duration to that starting timestamp. In the other case,
      // when the timestamp is `now`, the user has just listened to all those tracks, so
      // the most recent track will be the last one of the album/selection.
      tracklist.reverse();
    }

    const tracksToScrobble = tracklist
      .filter(({ id }) => userHasNotSelectedTracks || selectedTracks.has(id))
      .reduce((result, track) => {
        const newTrack = {
          ...track,
          title: cleanTitleWithPattern(track.title, cleanupPattern),
          album: albumInfo?.name || '',
          albumArtist: albumInfo?.artist || '',
          timestamp: rollingTimestamp,
        };

        // Prepare timestamp for next track
        rollingTimestamp = timestampCalculationSubstractsTime
          ? subSeconds(rollingTimestamp, track.duration || DEFAULT_SONG_DURATION)
          : addSeconds(rollingTimestamp, track.duration || DEFAULT_SONG_DURATION);

        // Adds the track to the array keeping timestamps chronological
        if (timestampCalculationSubstractsTime) {
          result.unshift(newTrack);
        } else {
          result.push(newTrack);
        }

        return result;
      }, [])
      .filter(({ title }) => title !== '');

    enqueueScrobble(dispatch, getCaptchaToken)(tracksToScrobble);
    setCanScrobble(selectedTracks.size > 0);
    setSelectedTracks(new Set());
    setLastSelectedTrack(tracks[0].id);
    setShowTimestampCopy(false);
  };

  const tracksUsingAlbumInfo = tracks.map((track) => ({
    ...track,
    album: albumInfo?.name || '',
    albumArtist: albumInfo?.artist || '',
  }));

  return (
    <>
      <AlbumMetadata albumInfo={albumInfo} tracks={tracks} isLoading={!hasAlbumInfo}>
        {hasAlbumInfo && albumHasTracks && (
          <div className="self-end">
            <label className="cursor-pointer label justify-start gap-2 me-4">
              <input
                type="radio"
                id="useNowTimestamp"
                name="useCustomTimestamp"
                className="radio radio-sm"
                checked={!useCustomTimestamp}
                onChange={toggleCustomTimestamp}
              />
              <span className="label-text">
                <Trans i18nKey="now" />
              </span>
            </label>
            <span>
              <label className="cursor-pointer label justify-start gap-2">
                <input
                  type="radio"
                  id="useCustomTimestamp"
                  name="useCustomTimestamp"
                  className="radio radio-sm"
                  checked={useCustomTimestamp}
                  onChange={toggleCustomTimestamp}
                />
                <span className="label-text">
                  <Trans i18nKey="customTimestamp" />
                </span>
              </label>
              <FontAwesomeIcon
                id="timestampInfoIcon"
                icon={faQuestionCircle}
                className="text-gray-500 cursor-pointer ms-2 mb-1"
                onClick={toggleTimestampCopy}
              />
            </span>
          </div>
        )}
      </AlbumMetadata>

      {showTimestampCopy && (
        <div role="alert" className="alert alert-info alert-soft items-start text-justify">
          <FontAwesomeIcon icon={faInfoCircle} color="var(--color-info)" size="2x" className="mt-1 opacity-80" />
          <span>
            <Trans i18nKey="albumTimestampLogicDescription" />
          </span>
          <button className="btn btn-sm btn-ghost" onClick={toggleTimestampCopy}>
            ✕
          </button>
        </div>
      )}

      {useCustomTimestamp && (
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-4 mt-3 mb-4">
              <div className="skeleton h-8"></div>
              <div className="skeleton h-8"></div>
            </div>
          }
        >
          <DateTimePicker className="mt-3 mb-4" value={customTimestamp} onChange={handleTimestampChange} />
        </Suspense>
      )}

      {albumHasTracks && (
        <div className="flex flex-wrap items-center gap-2 my-2">
          <div className="lg:flex-1" />
          {amznLink && (
            <a href={amznLink} className="btn" target="_blank" rel="noopener noreferrer" title={t('buyOnAmzn')}>
              <FontAwesomeIcon icon={faShoppingCart} />
            </a>
          )}
          <Button className="grow lg:flex-1" color="primary" onClick={scrobbleSelectedTracks} disabled={!canScrobble}>
            <Trans i18nKey={selectedTracks.size > 0 ? 'scrobbleSelected' : 'scrobbleAlbum'}>Scrobble it</Trans>
          </Button>
          <TurnstileWrapper action="scrobble-album" className="mt-1 mb-3" />
        </div>
      )}

      {isLoading ? (
        <Spinner />
      ) : (
        <TrackList
          tracks={tracksUsingAlbumInfo}
          selected={selectedTracks}
          onSelect={selectTrack}
          empty={<EmptyDiscMessage />}
        >
          <TrackList.Toolbar>
            <TrackList.Filter />
          </TrackList.Toolbar>
        </TrackList>
      )}
    </>
  );
}
