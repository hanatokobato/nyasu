'use client';

import LinkActionView, {
  LinkActionStatus,
} from '@/app/components/LinkActionView';
import { useReminders } from '@/hooks/reminders/useReminders';
import { apiErrorMessage } from '@/lib/apiError';
import Link from 'next/link';
import React, { useState } from 'react';

const TurnOff = ({ user, token }: { user: string; token: string }) => {
  const { unsubscribe } = useReminders();
  const [status, setStatus] = useState<LinkActionStatus>('idle');
  const [error, setError] = useState<string>();

  // Turns reminders off on a click, not on load: mail scanners open every link.
  const turnOff = async () => {
    setStatus('working');
    setError(undefined);
    try {
      await unsubscribe(user, token);
      setStatus('done');
    } catch (e) {
      setError(apiErrorMessage(e));
      setStatus('error');
    }
  };

  return (
    <LinkActionView
      buttonLabel="Tắt nhắc nhở"
      status={status}
      error={error}
      done={
        <p className="text-xl">
          Đã tắt nhắc nhở. Bạn có thể bật lại trong trang{' '}
          <Link href="/account" className="font-bold text-action-dark">
            Tài khoản
          </Link>
          .
        </p>
      }
      onAction={turnOff}
    />
  );
};

export default TurnOff;
