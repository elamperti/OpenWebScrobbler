import { useEffect, useState } from 'react';
import { useGrowthBook } from '@growthbook/growthbook-react';
import { useQuery } from '@tanstack/react-query';
import { saveToLocalStorage } from 'localstorage';
import ReactGA from 'react-ga-neo';

import { userGetProfile } from 'utils/clients/api/methods/userGetProfile';
import { userTransformer } from 'utils/clients/api/transformers/user.transformer';
import { sha256 } from 'utils/common';

import useLocalStorage from './useLocalStorage';

import type { User } from 'utils/types/user';

const emptyUser = userTransformer(null);

export type UseUserDataResult = {
  user?: User;
  isLoggedIn: boolean;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  isReady: boolean;
};

export type UseUserDataHook = () => UseUserDataResult;

export const useUserData: UseUserDataHook = () => {
  const [storedUserData, updateStoredUserData, clearStoredUserData] = useLocalStorage('userProfile', emptyUser);
  const growthbook = useGrowthBook();
  const { data, isLoading, isFetching, isSuccess, isStale, isError } = useQuery({
    queryKey: ['user', 'self'],
    queryFn: () =>
      userGetProfile().then((data) => {
        // There is nothing worth keeping about a visitor, and storing it would
        // put the profile back right after a logout cleared it.
        if (data.isLoggedIn) {
          updateStoredUserData(data);
        } else {
          clearStoredUserData();
        }
        return data;
      }),
    // Every read is a live Last.fm call, uncached and uncoalesced, so this stays low-traffic.
    staleTime: 1000 * 60 * 15, // minutes
    placeholderData: storedUserData,
  });
  // placeholderData only covers the pending state: once the query errors the data
  // is gone, and consumers reading `user.name` would crash on a failing API.
  const profile = data ?? storedUserData ?? emptyUser;
  const [hashedUserId, setHashedUserId] = useState(null);

  useEffect(() => {
    if (isSuccess && data?.user?.name) {
      sha256(data.user.name).then((hash) => {
        setHashedUserId(hash);
        ReactGA.set({
          userId: hash,
        });
        saveToLocalStorage('hashedUID', hash);
      });
    }
  }, [isSuccess, data]);

  useEffect(() => {
    if (growthbook?.ready) {
      growthbook.setAttributes({
        ...growthbook.getAttributes(),
        loggedIn: true,
        id: hashedUserId,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [growthbook?.ready, hashedUserId]);

  return {
    user: profile.user,
    isLoggedIn: isLoading ? false : profile.isLoggedIn,
    isLoading,
    isError,
    isFetching,
    isReady: !isStale && !isFetching,
  };
};
