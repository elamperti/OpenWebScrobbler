// Pro icons are read through a namespace (`proDuotone.faXxx`). When the licensed
// @elamperti/pro-*-svg-icons packages aren't installed, the specifier is aliased
// to a stub (see vite.config.mjs) and every access is `undefined`, so the
// `?? faSomeOtherIcon` fallback keeps everything working for unlicensed devs.
// Namespace access (not named imports) is required so a missing icon is a runtime
// `undefined` rather than a link-time error that breaks Vite's dev server.
import * as proDuotone from '@elamperti/pro-duotone-svg-icons';

import { faPlayCircle } from '@fortawesome/free-regular-svg-icons';
import {
  faCheck,
  faChevronDown,
  faChevronLeft,
  faCompactDisc,
  faExternalLinkAlt,
  faGlobe,
  faHandHoldingHeart,
  faHeadphonesAlt,
  faLightbulb,
  faList,
  faSignInAlt,
  faUser,
  faUserFriends,
} from '@fortawesome/free-solid-svg-icons';

import type { IconProp } from '@fortawesome/fontawesome-svg-core';

// Sorted alphabetically
export const icons = {
  album: proDuotone.faAlbumCollection ?? faCompactDisc,
  check: faCheck,
  chevronDown: faChevronDown,
  chevronLeft: faChevronLeft,
  externalLink: faExternalLinkAlt,
  globe: faGlobe,
  headphones: faHeadphonesAlt, // logo
  lightbulb: faLightbulb,
  logIn: proDuotone.faSignIn ?? faSignInAlt,
  otherUser: proDuotone.faUserFriends ?? faUserFriends,
  setlist: proDuotone.faUsersClass ?? faList,
  playlist: proDuotone.faListMusic ?? faList,
  song: proDuotone.faPlayCircle ?? faPlayCircle,
  support: proDuotone.faHandHoldingHeart ?? faHandHoldingHeart,
  user: proDuotone.faUserMusic ?? faUser,
} satisfies Record<string, IconProp>;

export type IconName = keyof typeof icons;
