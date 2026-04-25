import ReactGA from 'react-ga-neo';
import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { faList } from '@fortawesome/free-solid-svg-icons';

import SearchForm from 'components/SearchForm';
import TitleWithIcon from 'components/TitleWithIcon';

export function extractSetlistID(setlistUrl: string): string | null {
  return setlistUrl.match(/([a-zA-Z0-9]+)(?=\.htm)/)?.[0] ?? null;
}

export function ScrobbleSetlistSearch() {
  const navigate = useNavigate();
  const validator = (setlistUrl) => setlistUrl.trim().length > 2;
  const { t } = useTranslation();

  const onSearch = (query) => {
    ReactGA.event({
      category: 'Interactions',
      action: 'Search setlist',
    });
    const setlistId = extractSetlistID(query);

    if (setlistId) {
      navigate(`/scrobble/setlist/view/${setlistId}`);
    } else {
      navigate(`/scrobble/setlist/search/${query}`, {
        state: {
          query,
        },
      });
    }
  };

  return (
    <div className="flex-1 mt-3">
      <div className="w-full md:w-10/12 lg:w-8/12 xl:w-1/2 mx-auto">
        <TitleWithIcon icon={faList} i18nKey="scrobbleSetlist" className="mb-3" />
        <p>
          <Trans i18nKey="searchSetlistPrompt">Search by artist name or paste a setlist.fm link</Trans>
        </p>
        <SearchForm
          searchCopy={t('search')}
          onSearch={onSearch}
          ariaLabel="Setlist"
          id="setlistToSearch"
          validator={validator}
        ></SearchForm>
      </div>
    </div>
  );
}
