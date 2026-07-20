import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { faUserFriends } from '@fortawesome/free-solid-svg-icons';

import Button from 'components/Button';
import Icon from 'components/Icon';
import SearchForm from 'components/SearchForm';
import TitleWithIcon from 'components/TitleWithIcon';
import { usernameIsValid } from 'utils/common';

export function UserResultsHeading({ isLoading, userToSearch }: { isLoading: boolean; userToSearch: string }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const switchUserQuery = (newUser: string) => {
    queryClient.cancelQueries({ queryKey: ['profile'] });
    navigate(`/scrobble/user/${newUser}`);
  };

  return (
    <div className="flex flex-col md:flex-row mb-3 gap-4">
      <div className="md:w-2/3 flex items-center">
        <Button
          color="ghost"
          variant="round"
          onClick={() => navigate('/scrobble/user', { state: { userToSearch } })}
          size="sm"
          className="me-3"
        >
          <Icon icon="chevronLeft" />
        </Button>
        <TitleWithIcon icon={faUserFriends} i18nKey="scrobbleFromOtherUser" className="w-full m-0 inline" />
      </div>
      <div className="md:w-1/3 flex items-center justify-end">
        <SearchForm
          onSearch={switchUserQuery}
          searchCopy={t('search')}
          ariaLabel="Username"
          autocomplete="off"
          id="userToSearch"
          maxLength={15}
          size="sm"
          value=""
          readOnly={isLoading}
          validator={usernameIsValid}
          feedbackMessageKey="invalidUsername"
        />
      </div>
    </div>
  );
}
