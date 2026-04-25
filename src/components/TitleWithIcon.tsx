import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import type { IconProp } from '@fortawesome/fontawesome-svg-core';

type HeadingLevel = 2 | 3 | 4 | 5 | 6;

export default function TitleWithIcon({
  icon,
  i18nKey,
  className,
  level = 2,
}: {
  icon: IconProp;
  i18nKey: string;
  className?: string;
  level?: HeadingLevel;
}) {
  const HeadingElement: React.ElementType = `h${level}`;

  return (
    <HeadingElement className={`h${level}${className ? ' ' + className : ''}`}>
      <FontAwesomeIcon icon={icon} className="me-2 opacity-65" />
      <Trans i18nKey={i18nKey} />
    </HeadingElement>
  );
}
