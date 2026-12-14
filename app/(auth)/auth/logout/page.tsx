'use client';

import React, { useCallback, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { buildApiClient } from '@/lib/apiClient';

const Logout = () => {
  const logoutHandler = useCallback(async () => {
    try {
      // Revoke the token on the API while the session still holds it.
      await buildApiClient().deleteApiV1AuthLogout();
    } catch (err: unknown) {
      // Sign out anyway: a failed call must not keep the user logged in.
      console.log(err);
    }
    try {
      await signOut();
    } catch (err: unknown) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    logoutHandler();
  }, [logoutHandler]);

  return <></>;
};

export default Logout;
