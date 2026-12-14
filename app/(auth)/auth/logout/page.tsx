'use client';

import React, { useCallback, useEffect } from 'react';
import { signOut } from 'next-auth/react';

const Logout = () => {
  const logoutHandler = useCallback(async () => {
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
