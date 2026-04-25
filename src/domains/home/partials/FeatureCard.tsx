import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Card } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';

import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import './FeatureCard.css';

export default function FeatureCard({ href, i18nKey, icon }: { href: string; i18nKey: string; icon: IconProp }) {
  return (
    <Card className="ows-FeatureCard h-full bg-surface-2 p-4 border border-grape-700 hover:border-primary">
      <Link to={href} className="h-full" data-cy={`FeatureCard-${i18nKey}`}>
        <Card.Body className="flex flex-col h-full">
          <Card.Title className="font-bold text-lg mt-2 lg:mt-1 mb-1">
            <h2 className="h3">
              {/* Refactor: make icons stand out */}
              <FontAwesomeIcon icon={icon} className="pt-1 me-2" />
              <Trans i18nKey={i18nKey} />
            </h2>
          </Card.Title>
          <div className="flex flex-row flex-1 gap-4 md:gap-0">
            <p className="text-sm opacity-60 flex-1 min-w-0 me-2">
              <Trans i18nKey={`${i18nKey}.description`} />
            </p>
            <div className="flex items-start md:items-end rtl:mirror">
              <FontAwesomeIcon icon={faChevronRight} className="ows-FeatureCard-chevron rounded-full" />
            </div>
          </div>
        </Card.Body>
      </Link>
    </Card>
  );
}
