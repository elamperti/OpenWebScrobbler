import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { icons } from 'utils/icons.js';

import type { FontAwesomeIconProps } from '@fortawesome/react-fontawesome';
import type { IconName } from 'utils/icons';

type IconProps = Omit<FontAwesomeIconProps, 'icon'> & { icon: IconName };

export default function Icon({ icon, ...rest }: IconProps) {
  return <FontAwesomeIcon icon={icons[icon]} {...rest} />;
}
