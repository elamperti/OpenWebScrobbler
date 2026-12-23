import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Icon from 'components/Icon';

import ArtistResults from './ArtistResults';
import BottomFade from './BottomFade';

import type { Provider } from 'Constants';

interface ArtistsAccordionProps {
  dataProvider: Provider;
  initiallyExpanded: boolean;
  query: string;
}

/** Artists are only searched while the accordion is expanded */
export default function ArtistsAccordion({ dataProvider, initiallyExpanded, query }: ArtistsAccordionProps) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(initiallyExpanded);
  const contentId = useId();

  return (
    <section
      className="order-last md:order-first sticky bottom-0 md:static z-10 md:z-auto min-w-0 max-sm:-mx-4 sm:max-md:mx-[calc(50%-50vw)] rounded-t-lg md:rounded-lg border max-md:border-x-0 border-(--border-hairline) bg-base-200 md:bg-base-200/60 max-md:shadow-lg shadow-black/60"
      data-cy="ArtistsAccordion"
    >
      <BottomFade className="absolute inset-x-0 bottom-full md:hidden" />
      <h3>
        <button
          type="button"
          className="h3 flex w-full cursor-pointer items-center justify-between px-4 py-3"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {t('artists', 'Artists')}
          <Icon
            icon="chevronDown"
            size="sm"
            className={`text-muted transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          />
        </button>
      </h3>
      <div id={contentId} hidden={!isExpanded} className="px-2 pb-2">
        {isExpanded && <ArtistResults query={query} dataProvider={dataProvider} />}
      </div>
    </section>
  );
}
