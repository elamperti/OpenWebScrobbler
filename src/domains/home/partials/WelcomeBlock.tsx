import { Trans } from 'react-i18next';

import { useUserData } from 'hooks/useUserData';

export default function WelcomeBlock() {
  const { user, isLoggedIn } = useUserData();
  const username = user.name || 'human';
  return (
    <>
      <h1 className="text-2xl sm:text-3xl font-bold mb-2">
        <Trans i18nKey="welcomeBackUser" values={{ username }}>
          Welcome back, human!
        </Trans>
      </h1>
      {!isLoggedIn && (
        <p className="lead mb-4">
          <Trans i18nKey="purpose" />
        </p>
      )}
    </>
  );
}
