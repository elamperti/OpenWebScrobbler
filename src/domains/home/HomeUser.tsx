import { Divider } from 'react-daisyui';
import { faCompactDisc, faList, faPencilAlt, faUserFriends } from '@fortawesome/free-solid-svg-icons';

import Container from 'components/Container';

import FeatureCard from './partials/FeatureCard';
import SocialNetworksBlock from './partials/SocialNetworksBlock';
import WelcomeBlock from './partials/WelcomeBlock';

export default function Home() {
  return (
    <>
      <Container>
        <div className="rounded px-3 sm:px-4 py-3 sm:py-5 md:py-4" data-cy="HomeUser">
          <WelcomeBlock />
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            <FeatureCard href="/scrobble/song" icon={faPencilAlt} i18nKey="scrobbleManually" />
            <FeatureCard href="/scrobble/album" icon={faCompactDisc} i18nKey="scrobbleFromAlbum" />
            <FeatureCard href="/scrobble/user" icon={faUserFriends} i18nKey="scrobbleFromOtherUser" />
            <FeatureCard href="/scrobble/setlist" icon={faList} i18nKey="scrobbleFromSetlist" />
          </div>
        </div>
      </Container>
      <Divider />
      <Container>
        <SocialNetworksBlock />
      </Container>
    </>
  );
}
