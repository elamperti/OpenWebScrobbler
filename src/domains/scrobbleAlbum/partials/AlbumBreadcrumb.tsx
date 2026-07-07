import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Breadcrumbs } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCompactDisc, faUser } from '@fortawesome/free-solid-svg-icons';

import ProviderItem from './ProviderItem';

import { PROVIDER_DISCOGS, PROVIDER_LASTFM } from 'Constants';

import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { Album, DiscogsAlbum, LastFmAlbum } from 'utils/types/album';

import './AlbumBreadcrumb.css';

function generateBreadcrumbItem(targetPath: string, caption: string, state = {}, icon: IconProp = undefined) {
  return (
    <Breadcrumbs.Item className="ows-AlbumBreadcrumb-item" key={targetPath}>
      <Link to={targetPath} state={state}>
        {icon && <FontAwesomeIcon icon={icon} className="me-2 mt-1" />}
        {caption}
      </Link>
    </Breadcrumbs.Item>
  );
}

interface AlbumBreadcrumbProps {
  album?: Album;
  albumQuery?: string;
  artistQuery?: string;
  artistDiscogsId?: string;
  dataProvider?: string;
  showProviderDropdown?: boolean;
}

export default function AlbumBreadcrumb({
  albumQuery,
  artistQuery,
  artistDiscogsId,
  album,
  dataProvider,
  showProviderDropdown,
}: AlbumBreadcrumbProps) {
  const { t } = useTranslation();
  const itemList = [generateBreadcrumbItem('/scrobble/album', t('search'), { provider: dataProvider })];

  if (albumQuery) {
    itemList.push(
      generateBreadcrumbItem(
        `/scrobble/album/search/${encodeURIComponent(albumQuery.replace(/%(?![0-9A-F])/g, 'PERCENT_SIGN'))}`,
        `"${albumQuery}"`, // This is quoting the query
        { provider: dataProvider }
      )
    );
  }

  const albumArtist = album?.artist;
  if (artistQuery || albumArtist) {
    if (artistDiscogsId) {
      itemList.push(
        generateBreadcrumbItem(
          `/scrobble/artist/dsid/${artistDiscogsId}`,
          albumArtist || artistQuery,
          { artist: albumArtist, query: albumQuery },
          faUser
        )
      );
    } else {
      itemList.push(
        generateBreadcrumbItem(
          `/scrobble/artist/${encodeURIComponent(albumArtist || artistQuery).replace(
            /%(?![0-9A-F])/g,
            'PERCENT_SIGN'
          )}`,
          albumArtist || `"${artistQuery}"`, // This is quoting the query
          { query: albumQuery, provider: dataProvider },
          albumArtist ? faUser : undefined
        )
      );
    }
  }

  if (album && album.name) {
    let targetPath;

    if (album.source === PROVIDER_LASTFM) {
      targetPath = `/scrobble/album/view/mbid/${(album as LastFmAlbum).mbid}`;
    } else if (album.source === PROVIDER_DISCOGS) {
      targetPath = `/scrobble/album/view/dsid/${(album as DiscogsAlbum).discogsId}`;
    } else {
      targetPath =
        `/scrobble/album/view/${encodeURIComponent(album.artist.replace('%', ''))}` +
        `/${encodeURIComponent(album.name.replace('%', ''))}`;
    }

    itemList.push(generateBreadcrumbItem(targetPath, album.name, { query: albumQuery }, faCompactDisc));
  }

  const hideDataSource = dataProvider && album?.source === dataProvider;
  console.log('DATA PROVIDER IS', dataProvider, 'ALBUM SOURCE IS', album?.source, 'HIDE DATASOURCE?', hideDataSource);

  return (
    <div className="flex items-center my-3 bg-base-200/35 px-4 rounded-md">
      <Breadcrumbs className="">{itemList}</Breadcrumbs>
      {dataProvider && !hideDataSource && (
        <div className="flex-1 text-right">
          <ProviderItem dataProvider={dataProvider} readOnly={!showProviderDropdown} />
        </div>
      )}
    </div>
  );
}
