import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLinkAlt } from '@fortawesome/free-solid-svg-icons';

import Avatar from 'components/Avatar';

import './UserCard.css';

type UserCardProps = {
  name: string;
  user: any;
  isHeading: boolean;
  withLinkToProfile?: boolean;
};

export function UserCard({ name, user, isHeading, withLinkToProfile }: UserCardProps) {
  return (
    <div className={`user-card flex items-start w-100 px-3 g-0 items-center${isHeading ? ' py-3' : ''}`}>
      <div className="text-center">
        <Avatar url={user.avatar?.lg} alt={name} size="lg" />
      </div>
      <div className="d-flex-grow-1 ps-3 mt-2">
        <h3 className="text-[1.5rem] font-bold">{name}</h3>
        {withLinkToProfile && (
          <div>
            <a href={user.url || `https://last.fm/user/${name}`} target="_blank" rel="noopener noreferrer">
              <Trans i18nKey="visitProfile">Visit profile</Trans>
            </a>{' '}
            <FontAwesomeIcon icon={faExternalLinkAlt} className="opacity-65" />
          </div>
        )}
      </div>
    </div>
  );
}

export default UserCard;
