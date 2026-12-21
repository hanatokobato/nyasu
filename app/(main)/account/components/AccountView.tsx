import React from 'react';
import Button from '@/app/components/buttons/Button';
import PokeBallSpinner from '@/app/components/PokeBallSpinner';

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
  <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-8">
    <h1 className="text-2xl font-extrabold">Tài khoản</h1>
    {email === null ? (
      <PokeBallSpinner size={32} />
    ) : (
      <>
        <div className="rounded-card bg-white p-5 shadow-card">
          <p className="break-words text-lg">{`Email: ${email}`}</p>
          {confirmed ? (
            <p className="mt-3 inline-block rounded-full bg-tint-green px-3 py-1 font-semibold text-correct">
              Đã xác nhận ✓
            </p>
          ) : (
            <div className="mt-3 flex flex-col gap-3">
              <span className="text-muted">Chưa xác nhận</span>
              <Button
                type="button"
                className="w-full max-w-xs"
                disabled={sending}
                onClick={onResend}
              >
                Gửi email xác nhận
              </Button>
            </div>
          )}
        </div>
        <div className="rounded-card bg-white p-5 shadow-card">
          <label className="flex items-center gap-3 text-lg">
            <input
              type="checkbox"
              role="switch"
              className="peer sr-only"
              checked={remindersEnabled === true}
              disabled={
                !confirmed || savingReminders || remindersEnabled === null
              }
              onChange={(e) => onToggleReminders(e.target.checked)}
            />
            <span
              aria-hidden="true"
              className="relative h-7 w-12 shrink-0 rounded-full bg-muted transition-colors peer-checked:bg-action peer-disabled:opacity-50 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
            />
            Nhắc ôn tập qua email
          </label>
          <p className="mt-2 text-muted">
            Gửi khi có từ cần ôn tập. Không gửi từ 22:00 đến 7:00.
          </p>
          {!confirmed && (
            <p className="mt-2 text-warn">Xác nhận email để bật nhắc nhở.</p>
          )}
        </div>
      </>
    )}
  </div>
);

export default AccountView;
