import React from 'react';
import Button from '@/app/components/buttons/Button';

type Props = {
  email: string | null;
  confirmed: boolean;
  sending: boolean;
  onResend: () => Promise<void>;
};

const AccountView = ({ email, confirmed, sending, onResend }: Props) => (
  <div className="flex justify-center px-4 py-12">
    <div className="w-full max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Tài khoản</h1>
      {email === null ? (
        <p>Đang tải...</p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-lg">{`Email: ${email}`}</p>
          {confirmed ? (
            <p className="text-lime-600 font-bold">Đã xác nhận ✓</p>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-zinc-500">Chưa xác nhận</span>
              <Button
                type="button"
                className="w-72"
                disabled={sending}
                onClick={onResend}
              >
                Gửi email xác nhận
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  </div>
);

export default AccountView;
