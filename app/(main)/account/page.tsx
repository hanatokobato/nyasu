'use client';

import { useAccount } from '@/hooks/account/useAccount';
import { apiErrorMessage } from '@/lib/apiError';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import AccountView from './components/AccountView';

const AccountPage = () => {
  const { fetchUser, resendConfirmation } = useAccount();
  const [email, setEmail] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [sending, setSending] = useState(false);

  // The session's copy of the user goes stale, so ask the API.
  useEffect(() => {
    fetchUser()
      .then((user) => {
        setEmail(user.email);
        setConfirmed(Boolean(user.emailConfirmedAt));
      })
      .catch((e) => toast(apiErrorMessage(e), { type: 'error' }));
  }, [fetchUser]);

  const resend = async () => {
    setSending(true);
    try {
      await resendConfirmation();
      toast('Đã gửi email xác nhận. Hãy kiểm tra hộp thư.', {
        type: 'success',
      });
    } catch (e) {
      toast(apiErrorMessage(e), { type: 'error' });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      <AccountView
        email={email}
        confirmed={confirmed}
        sending={sending}
        onResend={resend}
      />
    </>
  );
};

export default AccountPage;
