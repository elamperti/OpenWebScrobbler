import { Suspense, useContext, useEffect, useState } from 'react';
import addDays from 'date-fns/addDays';
import addSeconds from 'date-fns/addSeconds';
import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';
import { useDispatch } from 'react-redux';

import { Button, Radio } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb } from '@fortawesome/free-regular-svg-icons';
import { faExchangeAlt, faHeart, faThumbtack, faWandMagicSparkles } from '@fortawesome/free-solid-svg-icons';

import { useCaptcha } from 'hooks/useCaptcha';
import { useSettings } from 'hooks/useSettings';
import { createAlert, dismissAlert } from 'store/actions/alertActions';
import { enqueueScrobble } from 'store/actions/scrobbleActions';

import { ScrobbleCloneContext } from './ScrobbleSong';

import { DEFAULT_SONG_DURATION } from 'Constants';

import './SongForm.css';

import { TurnstileWrapper } from 'components/Captcha';
import DateTimePicker from 'components/DateTimePicker';
import Tooltip from 'components/Tooltip';
import { trackGetInfo } from 'utils/clients/lastfm/methods/trackGetInfo';
import { splitArtistTitleFromText } from 'utils/string';

import type { Scrobble } from 'utils/types/scrobble';
import type { SongMatch } from 'utils/types/string';

const controlOrder = ['artist', 'title', 'album']; // Used for arrow navigation

enum AutoFillStatus {
  Idle = '',
  Success = 'autofill-success',
  Fail = 'autofill-fail',
}

const reLastfmURL = /last\.fm(?:\/[a-zA-Z]{2})?\/music\/([^/]+)\/([^/]+?)\/([^/]+)/;
function parseLastFmUrl(url: string): SongMatch {
  const match = url.match(reLastfmURL);

  if (!match) {
    return null;
  }

  return {
    artist: decodeURIComponent(match[1].replace(/\+/g, ' ')),
    album: match[2] !== '_' ? decodeURIComponent(match[2].replace(/\+/g, ' ')) : undefined,
    title: decodeURIComponent(match[3].replace(/\+/g, ' ')),
  };
}

export function extractArtistTitle(text: string, reverse = false): SongMatch {
  return parseLastFmUrl(text) ?? splitArtistTitleFromText(text, reverse);
}

export function SongForm() {
  const [album, setAlbum] = useState('');
  const [artist, setArtist] = useState('');
  const [locks, setLocks] = useState({
    album: false,
    artist: false,
  });
  const [albumArtist, setAlbumArtist] = useState('');
  const [formIsValid, setFormValid] = useState(false);
  const [timestamp, setTimestamp] = useState(new Date());
  const [title, setTitle] = useState('');
  const [isCustomDate, setIsCustomDate] = useState(false);
  const [albumAutoFillStatus, setalbumAutoFillStatus] = useState(AutoFillStatus.Idle);

  const dispatch = useDispatch();
  const { isLoading: settingsLoading, settings } = useSettings();
  const { setCloneFn } = useContext(ScrobbleCloneContext);
  const { getCaptchaToken } = useCaptcha();

  // ToDo: refactor to use context or something more practical
  useEffect(() => {
    if (setCloneFn) {
      setCloneFn(() => cloneDataFromScrobble);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setCloneFn]);

  useEffect(() => {
    document.getElementById('artist').focus();
  }, []);

  useEffect(() => {
    validateForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artist, title, album]);

  /*
    Handling of keyboard events. These are binded to onKeyUp instead of onKeyDown
    because if the key is Enter (scrobble song) the state update should be fired
    before scrobbleSong() is called
  */
  const catchKeys = (event) => {
    /* eslint-disable default-case */
    switch (event.keyCode) {
      case 38: // Up arrow
        {
          const prevControl = controlOrder[(controlOrder.indexOf(event.target.id) + 2) % 3];
          document.getElementById(prevControl).focus();
        }
        break;
      case 40: // Down arrow
        {
          const nextControl = controlOrder[(controlOrder.indexOf(event.target.id) + 1) % 3];
          document.getElementById(nextControl).focus();
        }
        break;
      case 13: // Enter key
        if (formIsValid) {
          if (!settingsLoading) {
            scrobbleSong();
          }
        } else if (event.target.id === 'artist') {
          document.getElementById('title').focus();
        }
        break;
    }
  };

  const catchPaste = (event) => {
    if (!settings?.catchPaste || artist || title) return;

    const targetField = event.target.id;
    const textToSplit = event.clipboardData.getData('Text').trim();

    const splittedValues = extractArtistTitle(textToSplit, targetField === 'title');

    if (splittedValues) {
      // Save previous state to allow undoing the change
      const prevState = {
        artist,
        title,
        [targetField]: textToSplit,
      };

      setArtist(splittedValues.artist);
      setTitle(splittedValues.title);
      if (splittedValues.album) {
        setAlbum(splittedValues.album);
      }

      const undoPaste = () => {
        cloneDataFromScrobble(prevState);
        dispatch(dismissAlert({ category: 'paste' }));
      };

      dispatch(
        createAlert({
          type: 'info',
          category: 'paste',
          rawMessage: (
            <div>
              <Trans i18nKey="pasteIntercepted">Paste intercepted!</Trans> ✨
              <span onClick={undoPaste} className="ms-2 alert-link SongForm-PasteAlert">
                <Trans i18nKey="undo">Undo</Trans>
              </span>
            </div>
          ),
        })
      );

      validateForm();

      event.preventDefault(); // avoids the call to onChange handler
    }
  };

  const cloneDataFromScrobble = (scrobble: Partial<Scrobble>) => {
    setArtist(scrobble.artist);
    setTitle(scrobble.title);
    setAlbum(scrobble.album ?? album);
    setAlbumArtist(scrobble.albumArtist ?? albumArtist);
    if (scrobble.timestamp && scrobble.timestamp instanceof Date) {
      setTimestamp(scrobble.timestamp);
      setIsCustomDate(true);
    }
    validateForm();
  };

  const scrobbleSong = () => {
    enqueueScrobble(
      dispatch,
      getCaptchaToken
    )([
      {
        artist,
        title,
        album,
        albumArtist,
        timestamp: isCustomDate ? timestamp : new Date(),
      },
    ]);

    ReactGA.event({
      category: 'Interactions',
      action: 'Manual scrobble',
    });

    // Close paste alert if it exists
    dispatch(
      dismissAlert({
        category: 'paste',
      })
    );

    // Reset state
    setTitle('');
    if (!locks.artist) {
      setArtist('');
    }
    if (!locks.album) {
      setAlbum('');
      setAlbumArtist('');
    }

    if (isCustomDate) {
      const newTimestamp = addSeconds(timestamp, DEFAULT_SONG_DURATION);

      if (newTimestamp > addDays(new Date(), 1)) {
        // Goes too much into the future, disable custom timestamp
        setIsCustomDate(false);
      } else {
        setTimestamp(newTimestamp);
      }
    }

    document.getElementById(locks.artist ? 'title' : 'artist').focus();
  };

  const swapArtistTitle = () => {
    const newArtist = title;
    setTitle(artist);
    setArtist(newArtist);

    ReactGA.event({
      category: 'Interactions',
      action: 'Swap',
    });
  };

  const toggleLock = (field) => {
    return () => {
      setLocks({
        ...locks,
        [field]: !locks[field],
      });

      ReactGA.event({
        category: 'Interactions',
        action: 'Lock',
        label: field,
      });
    };
  };

  const toggleTimestampMode = () => {
    if (!isCustomDate) {
      ReactGA.event({
        category: 'Interactions',
        action: 'Use custom timestamp',
        label: 'Song',
      });
    }

    setIsCustomDate(!isCustomDate);
    setTimestamp(new Date());
  };

  const validateForm = () => {
    setFormValid(artist.trim().length > 0 && title.trim().length > 0);
  };

  const autoFillAlbum = async () => {
    if (!formIsValid) {
      return;
    }
    const info = await trackGetInfo({ artist, title });
    const suggestedAlbum = info?.album?.title;

    if (suggestedAlbum === undefined) {
      setalbumAutoFillStatus(AutoFillStatus.Fail);
    } else {
      setalbumAutoFillStatus(AutoFillStatus.Success);
      setAlbum(suggestedAlbum);
    }
    setTimeout(() => setalbumAutoFillStatus(AutoFillStatus.Idle), 1200);
  };

  return (
    <div className="SongForm" data-cy="SongForm">
      <div className="flex flex-col gap-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center">
          <label htmlFor="artist" className="sm:w-1/4 shrink-0 mb-1 sm:mb-0 required">
            <Trans i18nKey="artist">Artist</Trans>
          </label>
          <div className="flex items-stretch flex-1 min-w-0">
            <div className="flex-1 min-w-0 p-0 input-with-lock">
              <input
                type="text"
                name="artist"
                id="artist"
                tabIndex={1}
                className="input input-sm w-full has-button"
                data-cy="SongForm-artist"
                value={artist}
                onChange={(e) => setArtist((e.target as HTMLInputElement).value)}
                onKeyUp={catchKeys}
                onPaste={catchPaste}
              />
              <Tooltip i18nKey="lockArtist" className="lock-button">
                <div id="lock-artist" data-cy="SongForm-artist-lock" onClick={toggleLock('artist')}>
                  <FontAwesomeIcon className={locks.artist ? 'active' : ''} icon={faThumbtack} />
                </div>
              </Tooltip>
            </div>
            <div className="w-1/12 ps-3 text-nowrap swaptool-top">
              <span className="select-none inline-block rtl:transform-[scaleX(-1)]">⏋</span>
              <Tooltip
                placement="left"
                i18nKey="swapArtistTitle"
                className="relative top-[2em] sm:top-[1.2em] inset-s-[-1.05em]"
              >
                <button onClick={swapArtistTitle} className="btn btn-sm border-0" data-cy="SongForm-swap" id="btn-swap">
                  <FontAwesomeIcon rotation={90} icon={faExchangeAlt} size="sm" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center">
          <label htmlFor="title" className="sm:w-1/4 shrink-0 mb-1 sm:mb-0 required">
            <Trans i18nKey="title">Title</Trans>
          </label>
          <div className="flex items-stretch flex-1 min-w-0">
            <div className="flex-1 min-w-0 p-0">
              <input
                type="text"
                name="title"
                id="title"
                tabIndex={2}
                className="input input-sm w-full"
                data-cy="SongForm-title"
                value={title}
                onChange={(e) => setTitle((e.target as HTMLInputElement).value)}
                onKeyUp={catchKeys}
                onPaste={catchPaste}
              />
            </div>
            <div className="w-1/12 ps-3 swaptool-bottom">
              <span className="select-none inline-block rtl:transform-[scaleX(-1)]">⏌</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center">
          <label htmlFor="album" className="sm:w-1/4 shrink-0 mb-1 sm:mb-0">
            <Trans i18nKey="album">Album</Trans>
          </label>
          <div className="flex-1 min-w-0 p-0 input-with-lock">
            <input
              type="text"
              name="album"
              id="album"
              tabIndex={3}
              className="input input-sm w-full has-two-buttons"
              data-cy="SongForm-album"
              value={album}
              onChange={(e) => setAlbum((e.target as HTMLInputElement).value)}
              onKeyUp={catchKeys}
            />

            <Tooltip i18nKey="lockAlbum" className="lock-button">
              <div id="lock-album" data-cy="SongForm-album-lock" onClick={toggleLock('album')}>
                <FontAwesomeIcon className={locks.album ? 'active' : ''} icon={faThumbtack} />
              </div>
            </Tooltip>

            <Tooltip i18nKey={formIsValid ? 'autoFillAlbum' : 'autoFillAlbumInvalidForm'} className="autofill-button">
              <div
                className={albumAutoFillStatus}
                id="autofill-album"
                data-cy="SongForm-autofill-button"
                onClick={autoFillAlbum}
              >
                <FontAwesomeIcon
                  icon={faWandMagicSparkles}
                  className={formIsValid || albumAutoFillStatus === AutoFillStatus.Fail ? '' : 'disabled'}
                />
              </div>
            </Tooltip>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center">
          <label htmlFor="albumArtist" className="sm:w-1/4 shrink-0 mb-1 sm:mb-0">
            <Trans i18nKey="albumArtist">Album artist</Trans>
          </label>
          <div className="flex-1 min-w-0 p-0">
            <input
              type="text"
              name="albumArtist"
              id="albumArtist"
              tabIndex={3}
              className="input input-sm w-full has-button"
              data-cy="SongForm-albumArtist"
              value={albumArtist}
              onChange={(e) => setAlbumArtist((e.target as HTMLInputElement).value)}
              onKeyUp={catchKeys}
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-start">
          <label className="sm:w-1/4 shrink-0 mb-1 sm:mb-0 sm:pt-1">
            <Trans i18nKey="timestamp">Timestamp</Trans>
          </label>
          <div className="flex-1 min-w-0 p-0">
            <div className="flex gap-4">
              <label className="label cursor-pointer gap-2 py-1">
                <Radio
                  name="timestampMode"
                  checked={!isCustomDate}
                  onChange={toggleTimestampMode}
                  data-cy="timestampMode-now"
                  size="sm"
                />
                <span className="label-text">
                  <Trans i18nKey="now">Now</Trans>
                </span>
              </label>
              <label className="label cursor-pointer gap-2 py-1">
                <Radio
                  name="timestampMode"
                  checked={isCustomDate}
                  onChange={toggleTimestampMode}
                  data-cy="timestampMode-custom"
                  size="sm"
                />
                <span className="label-text">
                  <Trans i18nKey="custom">Custom</Trans>
                </span>
              </label>
            </div>
          </div>
        </div>
        {isCustomDate && (
          <div>
            <>
              <Suspense
                fallback={
                  <div>
                    <Trans i18nKey="loading">Loading...</Trans>
                  </div>
                }
              >
                <DateTimePicker value={timestamp} onChange={setTimestamp} />
              </Suspense>
              <div className="mt-1 text-info border-0 p-2 px-4 text-xs">
                <FontAwesomeIcon icon={faLightbulb} />{' '}
                <Trans i18nKey="lastfmWillRejectOldTimestamps">
                  Last.fm will reject scrobbles older than two weeks
                </Trans>
              </div>
            </>
          </div>
        )}
      </div>
      <TurnstileWrapper action="scrobble-song" className="mb-2 mx-auto" />

      <Button
        className="scrobble-button mt-4"
        tabIndex={4}
        color="primary"
        onClick={scrobbleSong}
        data-cy="scrobble-button"
        disabled={!formIsValid || settingsLoading}
      >
        <Trans i18nKey="scrobble">Scrobble</Trans>!
      </Button>

      {!settings?.hasActiveSubscription && (
        <div className="text-center text-sm text-secondary mt-2">
          <a href="https://www.patreon.com/OpenScrobbler" rel="noopener">
            <Trans i18nKey="considerDonating">Consider donating to the project!</Trans>
          </a>
          <FontAwesomeIcon className="ms-2" icon={faHeart} />
        </div>
      )}
    </div>
  );
}
