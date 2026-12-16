'use client';

import LinkActionView, {
  LinkActionStatus,
} from '@/app/components/LinkActionView';
import { useAccount } from '@/hooks/account/useAccount';
import { apiErrorMessage } from '@/lib/apiError';
import Link from 'next/link';
import React, { useState } from 'react';

const ConfirmEmail = ({ user, token }: { user: string; token: string }) => {
  const { confirmEmail } = useAccount();
  const [status, setStatus] = useState<LinkActionStatus>('idle');
  const [error, setError] = useState<string>();

  // Confirms on a click, not on load: mail scanners open every link.
  const confirm = async () => {
    setStatus('working');
    setError(undefined);
    try {
      await confirmEmail(user, token);
      setStatus('done');
    } catch (e) {
      setError(apiErrorMessage(e));
      setStatus('error');
    }
  };

  return (
    <LinkActionView
      buttonLabel="Xác nhận email"
      status={status}
      error={error}
      done={
        <p className="text-xl">
          Đã xác nhận email.{' '}
          <Link href="/account" className="font-bold text-action-dark">
            Tài khoản
          </Link>
        </p>
      }
      onAction={confirm}
    />
  );
};

export default ConfirmEmail;
