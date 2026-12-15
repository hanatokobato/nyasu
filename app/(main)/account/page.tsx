'use client';

import { useAccount } from '@/hooks/account/useAccount';
import { useReminders } from '@/hooks/reminders/useReminders';
import { apiErrorMessage } from '@/lib/apiError';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import AccountView from './components/AccountView';

const AccountPage = () => {
  const { fetchUser, resendConfirmation } = useAccount();
  const { fetchReminders, saveReminders } = useReminders();
  const [email, setEmail] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [sending, setSending] = useState(false);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean | null>(
    null
  );
  const [savingReminders, setSavingReminders] = useState(false);

  // The session's copy of the user goes stale, so ask the API. Each request
  // stands alone, so the email part still loads if reminders fail.
  useEffect(() => {
    const showError = (e: unknown) =>
      toast(apiErrorMessage(e), { type: 'error' });
    fetchUser()
      .then((user) => {
        setEmail(user.email);
        setConfirmed(Boolean(user.emailConfirmedAt));
      })
      .catch(showError);
    fetchReminders().then(setRemindersEnabled).catch(showError);
  }, [fetchUser, fetchReminders]);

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

  const toggleReminders = async (enabled: boolean) => {
    setSavingReminders(true);
    try {
      setRemindersEnabled(await saveReminders(enabled));
    } catch (e) {
      toast(apiErrorMessage(e), { type: 'error' });
    } finally {
      setSavingReminders(false);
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
        remindersEnabled={remindersEnabled}
        savingReminders={savingReminders}
        onToggleReminders={toggleReminders}
      />
    </>
  );
};

export default AccountPage;
