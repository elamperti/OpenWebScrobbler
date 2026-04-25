import { useEffect, useState } from 'react';
import { useFeatureIsOn } from '@growthbook/growthbook-react';
import ReactGA from 'react-ga-neo';
import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { faCompactDisc } from '@fortawesome/free-solid-svg-icons';

import SearchForm from 'components/SearchForm';
import TitleWithIcon from 'components/TitleWithIcon';
import useLocalStorage from 'hooks/useLocalStorage';

import AlbumList from './partials/AlbumList';

import { PROVIDER_DISCOGS, PROVIDER_LASTFM, PROVIDER_NAME } from 'Constants';

import type { Provider } from 'Constants';
import type { Album, DiscogsAlbum, LastFmAlbum } from 'utils/types/album';

export function ScrobbleAlbumSearch() {
  const [includeReleases, setIncludeReleases] = useState(false);
  const [lastUsedProvider, setLastUsedProvider] = useLocalStorage<Provider>('lastUsedProvider', PROVIDER_DISCOGS);
  const [dataProvider, setProvider] = useState<Provider>(lastUsedProvider);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const spotifyFF = useFeatureIsOn('spotify');
  const [recentAlbums] = useLocalStorage<Album[]>('recentAlbums', []);

  const toggleReleaseSwitch = () => setIncludeReleases(!includeReleases);

  useEffect(() => {
    setLastUsedProvider(dataProvider);
  }, [dataProvider, setLastUsedProvider]);

  const onSearch = (query) => {
    ReactGA.event({
      category: 'Interactions',
      action: 'Search album',
    });
    const queryWithSafeFormat = encodeURIComponent(query.trim().replace(/%(?![0-9A-F])/g, 'PERCENT_SIGN'));
    navigate(`/scrobble/album/search/${queryWithSafeFormat}`, {
      state: {
        provider: dataProvider,
        includeReleases,
        query,
      },
    });
  };

  const navigateToAlbum = (e) => {
    e.preventDefault();
    const { albumIndex } = e.currentTarget.dataset;
    const targetAlbum = recentAlbums[albumIndex];

    ReactGA.event({
      category: 'Interactions',
      action: 'Click album',
      label: albumIndex,
    });

    if ((targetAlbum as LastFmAlbum).mbid) {
      navigate(`/scrobble/album/view/mbid/${(targetAlbum as LastFmAlbum).mbid}`);
    } else if ((targetAlbum as DiscogsAlbum).discogsId) {
      navigate(`/scrobble/album/view/dsid/${(targetAlbum as DiscogsAlbum).discogsId}`);
    } else {
      const sanitizedArtistName = targetAlbum.artist ? encodeURIComponent(targetAlbum.artist.replace('%', '')) : '_';
      navigate(`/scrobble/album/view/${sanitizedArtistName}/${encodeURIComponent(targetAlbum.name.replace('%', ''))}`);
    }
  };

  const validator = (str) => str.trim().length > 0;

  const searchOptions = (
    <>
      <li
        onClick={() => setProvider(PROVIDER_DISCOGS)}
        className={dataProvider === PROVIDER_DISCOGS ? 'text-grape-500' : ''}
      >
        <a>Discogs</a>
      </li>
      <li
        onClick={() => setProvider(PROVIDER_LASTFM)}
        className={dataProvider === PROVIDER_LASTFM ? 'text-grape-500' : ''}
      >
        <a>Last.fm</a>
      </li>
      {spotifyFF && (
        <li className="disabled">
          <a>
            Spotify (<Trans i18nKey="comingSoon">coming soon!</Trans>)
          </a>
        </li>
      )}
    </>
  );

  return (
    <div className="ows-ScrobbleAlbumSearch">
      <div className="flex-1 mt-3">
        <div className="w-full md:w-10/12 lg:w-8/12 xl:w-1/2 mx-auto">
          <TitleWithIcon icon={faCompactDisc} i18nKey="scrobbleAlbum" className="mb-3" />
          <Trans i18nKey="findAlbumCopy" />:
          <SearchForm
            searchOptions={searchOptions}
            searchCopy={t('searchOnProvider', { dataProvider: PROVIDER_NAME[dataProvider] })}
            onSearch={onSearch}
            ariaLabel="Album or artist"
            id="albumOrArtistToSearch"
            validator={validator}
            feedbackMessageKey="emptyAlbum"
          />
          <label
            className={`cursor-pointer label justify-start gap-2 mt-2 ${
              dataProvider === PROVIDER_DISCOGS ? '' : 'invisible'
            }`}
          >
            <input
              type="checkbox"
              className="toggle toggle-sm"
              name="includeReleases"
              id="includeReleases"
              checked={includeReleases}
              onChange={toggleReleaseSwitch}
              data-cy="ScrobbleAlbumSearch-include-releases"
            />
            <span className={`label-text${includeReleases ? ' text-white' : ''}`}>
              <Trans i18nKey="includeReleases" />
            </span>
          </label>
        </div>
      </div>
      {recentAlbums.length > 0 && (
        <>
          <hr />
          <AlbumList albums={recentAlbums} onClick={navigateToAlbum} />
        </>
      )}
    </div>
  );
}
