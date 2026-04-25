import { Trans } from 'react-i18next';
import { NavLink as RouterNavLink } from 'react-router-dom';

import { Menu } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import type { IconProp } from '@fortawesome/fontawesome-svg-core';

export default function NavigationItem({
  external = false,
  href,
  i18nKey,
  icon,
}: {
  external?: boolean;
  href: string;
  i18nKey: string;
  icon: IconProp;
}) {
  return (
    <Menu.Item data-cy={`NavigationItem-${i18nKey}`} className="text-base-content/70 hover:text-base-content">
      <RouterNavLink to={href} {...(external ? { href } : {})} className="text-nowrap">
        <FontAwesomeIcon icon={icon} className="me-2" />
        <Trans i18nKey={i18nKey} />
      </RouterNavLink>
    </Menu.Item>
  );
}
