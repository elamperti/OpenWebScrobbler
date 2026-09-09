import axios from 'axios';

import { attachResponseHandler } from './apiErrorHandler';
import { getSessionToken } from './sessionToken';

import { OPENSCROBBLER_API_URL } from 'Constants';

export const openscrobblerAPI = axios.create({
  baseURL: OPENSCROBBLER_API_URL,
  headers: {
    'OWS-Version': process.env.REACT_APP_VERSION || '',
  },
});

openscrobblerAPI.interceptors.request.use((config) => {
  const token = getSessionToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

attachResponseHandler(openscrobblerAPI);
