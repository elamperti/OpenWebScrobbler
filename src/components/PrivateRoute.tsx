import { Navigate } from 'react-router-dom';

import { useUserData } from 'hooks/useUserData';

import type { FC } from 'react';

export default function PrivateRoute({ using: View, fallback: Fallback }: { using: FC; fallback?: FC }) {
  const { isLoggedIn, isFetching } = useUserData();

  if ((isFetching && !Fallback) || isLoggedIn) {
    return <View />;
  } else {
    return Fallback ? <Fallback /> : <Navigate to="/" />;
  }
}
