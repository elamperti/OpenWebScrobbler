import { Trans } from 'react-i18next';
import { NavLink as RouterNavLink } from 'react-router-dom';

import { Menu } from 'react-daisyui';

import Icon from 'components/Icon';

import type { IconName } from 'utils/icons';

export default function NavigationItem({
  external = false,
  href,
  i18nKey,
  icon,
}: {
  external?: boolean;
  href: string;
  i18nKey: string;
  icon: IconName;
}) {
  return (
    <Menu.Item data-cy={`NavigationItem-${i18nKey}`} className="text-base-content/70 hover:text-base-content">
      <RouterNavLink to={href} {...(external ? { href } : {})} className="text-nowrap">
        <Icon icon={icon} className="me-1" />
        <Trans i18nKey={i18nKey} />
      </RouterNavLink>
    </Menu.Item>
  );
}
