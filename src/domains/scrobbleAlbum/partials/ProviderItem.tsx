import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Dropdown } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown } from '@fortawesome/free-solid-svg-icons';

import { PROVIDER_DISCOGS, PROVIDER_LASTFM, PROVIDER_NAME } from 'Constants';

interface ProviderDropdownProps {
  dataProvider: string;
  readOnly?: boolean;
}

export default function ProviderItem({ dataProvider, readOnly }: ProviderDropdownProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const changeDataProvider = (provider) => {
    (document.activeElement as HTMLElement)?.blur();
    navigate('.', {
      replace: true,
      state: { provider },
    });
  };

  return (
    <>
      <span className="text-sm text-base-content/65">{t('dataProvider')}</span>
      {readOnly ? (
        <>
          {': '}
          <span data-cy="AlbumBreadcrumb-provider">{PROVIDER_NAME[dataProvider]}</span>
        </>
      ) : (
        <Dropdown hover end className="ms-2 group" data-cy="DataSourceDropdown">
          <Dropdown.Toggle data-cy="DataSourceDropdown-toggle">
            <span
              className="text-base-content/80 group-hover:text-base-content transition-opacity"
              data-cy="AlbumBreadcrumb-provider"
            >
              {PROVIDER_NAME[dataProvider]}
            </span>
            <FontAwesomeIcon icon={faCaretDown} className="ms-1 opacity-90" />
          </Dropdown.Toggle>
          <Dropdown.Menu className="bg-base-200 z-20 w-30 p-2 shadow" data-cy="DataSourceDropdown-menu">
            {[PROVIDER_DISCOGS, PROVIDER_LASTFM].map((providerName) => (
              <Dropdown.Item
                key={providerName}
                className={dataProvider === providerName ? 'font-bold bg-white/5 hover:bg-white/10' : ''}
                onClick={() => changeDataProvider(providerName)}
                data-cy={`DataSourceDropdown-item-${providerName}`}
              >
                {PROVIDER_NAME[providerName]}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>
      )}
    </>
  );
}
