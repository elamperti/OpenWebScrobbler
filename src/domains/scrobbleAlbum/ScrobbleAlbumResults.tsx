import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';

import { faCompactDisc } from '@fortawesome/free-solid-svg-icons';

import Spinner from 'components/Spinner';
import TitleWithIcon from 'components/TitleWithIcon';
import { albumSearch as DiscogsSearch } from 'utils/clients/discogs';
import { albumSearch as LastFmSearch } from 'utils/clients/lastfm';
import { sanitizeProvider } from 'utils/common';

import { hasDominantArtist } from './hasDominantArtist';
import AlbumBreadcrumb from './partials/AlbumBreadcrumb';
import AlbumResults from './partials/AlbumResults';
import ArtistsAccordion from './partials/ArtistsAccordion';

import { PROVIDER_DISCOGS } from 'Constants';

export function ScrobbleAlbumResults() {
  const [searchParams] = useSearchParams();
  const params = useParams();
  const { state } = useLocation();
  const [query, setQuery] = useState('');

  const dataProvider = state?.provider || sanitizeProvider(searchParams.get('source'));

  // This extracts the search parameter from the URL
  useEffect(() => {
    setQuery(decodeURIComponent(params?.albumName || '').replace('PERCENT_SIGN', '%'));
  }, [params]);

  const { data, isFetching } = useQuery({
    queryKey: ['albums', dataProvider, query, 1], // First page only for now
    queryFn: () => {
      if (dataProvider === PROVIDER_DISCOGS) {
        return DiscogsSearch(query, !!state?.includeReleases);
      } else {
        return LastFmSearch(query);
      }
    },
    enabled: !!query,
  });

  return (
    <>
      <TitleWithIcon icon={faCompactDisc} i18nKey="scrobbleAlbum" className="m-0 inline" />
      <AlbumBreadcrumb albumQuery={query} dataProvider={dataProvider} showProviderDropdown={true} />
      {isFetching ? (
        <Spinner />
      ) : (
        <div className="flex flex-col gap-4 mb-4">
          {query && (
            <ArtistsAccordion
              key={`${dataProvider}-${query}`}
              query={query}
              dataProvider={dataProvider}
              initiallyExpanded={!hasDominantArtist(data)}
            />
          )}
          <AlbumResults albums={data} query={query} />
        </div>
      )}
    </>
  );
}
