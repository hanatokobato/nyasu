'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';

// The register page sets it just before signIn. next-auth's redirect drops
// any callbackUrl, but sessionStorage survives the redirect in the same tab.
export const CONFIRMATION_SENT_KEY = 'nyasu.confirmationSentTo';

export const ConfirmationSentNoticeView = ({ email }: { email: string }) => (
  <div className="mb-8 rounded-xl border border-lime-600 bg-lime-50 p-4 text-center">
    <p>{`Nyasu đang gửi email xác nhận đến ${email}. Hãy mở email và bấm vào liên kết để xác nhận.`}</p>
    <p className="mt-2">
      Không thấy email? Gửi lại trong trang{' '}
      <Link href="/account" className="text-cyan-600 font-bold">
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
