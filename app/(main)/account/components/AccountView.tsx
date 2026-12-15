import React from 'react';
import Button from '@/app/components/buttons/Button';

type Props = {
  email: string | null;
  confirmed: boolean;
  sending: boolean;
  onResend: () => Promise<void>;
  // null while loading
  remindersEnabled: boolean | null;
  savingReminders: boolean;
  onToggleReminders: (enabled: boolean) => Promise<void>;
};

const AccountView = ({
  email,
  confirmed,
  sending,
  onResend,
  remindersEnabled,
  savingReminders,
  onToggleReminders,
}: Props) => (
  <div className="flex justify-center px-4 py-12">
    <div className="w-full max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Tài khoản</h1>
      {email === null ? (
        <p>Đang tải...</p>
      ) : (
        <>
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
          <div className="mt-10">
            <label className="flex items-center gap-3 text-lg">
              <input
                type="checkbox"
                role="switch"
                className="h-6 w-6 accent-cyan-600"
                checked={remindersEnabled === true}
                disabled={
                  !confirmed || savingReminders || remindersEnabled === null
                }
                onChange={(e) => onToggleReminders(e.target.checked)}
              />
              Nhắc ôn tập qua email
            </label>
            <p className="mt-2 text-zinc-500">
              Gửi khi có từ cần ôn tập. Không gửi từ 22:00 đến 7:00.
            </p>
            {!confirmed && (
              <p className="mt-2 text-amber-600">
                Xác nhận email để bật nhắc nhở.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  </div>
);

export default AccountView;
