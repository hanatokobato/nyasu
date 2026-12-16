'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';

// The register page sets it just before signIn. next-auth's redirect drops
// any callbackUrl, but sessionStorage survives the redirect in the same tab.
export const CONFIRMATION_SENT_KEY = 'nyasu.confirmationSentTo';

export const ConfirmationSentNoticeView = ({ email }: { email: string }) => (
  <div className="rounded-card bg-white p-4 text-center shadow-card">
    <p>{`Nyasu đang gửi email xác nhận đến ${email}. Hãy mở email và bấm vào liên kết để xác nhận.`}</p>
    <p className="mt-2">
      Không thấy email? Gửi lại trong trang{' '}
      <Link href="/account" className="font-bold text-action-dark">
        Tài khoản
      </Link>
      .
    </p>
  </div>
);

// Removing the value makes the notice show once.
const ConfirmationSentNotice = () => {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const sentTo = sessionStorage.getItem(CONFIRMATION_SENT_KEY);
    if (sentTo) {
      sessionStorage.removeItem(CONFIRMATION_SENT_KEY);
      setEmail(sentTo);
    }
  }, []);

  return email ? <ConfirmationSentNoticeView email={email} /> : null;
};

export default ConfirmationSentNotice;
