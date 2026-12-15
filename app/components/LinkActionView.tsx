import React from 'react';
import Button from '@/app/components/buttons/Button';

export type LinkActionStatus = 'idle' | 'working' | 'done' | 'error';

type Props = {
  buttonLabel: string;
  status: LinkActionStatus;
  error?: string;
  done: React.ReactNode;
  onAction: () => Promise<void>;
};

const LinkActionView = ({
  buttonLabel,
  status,
  error,
  done,
  onAction,
}: Props) => (
  <div className="flex justify-center px-4 py-24">
    <div className="w-full max-w-sm text-center">
      {status === 'done' ? (
        done
      ) : (
        <Button
          type="button"
          disabled={status === 'working'}
          onClick={onAction}
        >
          {buttonLabel}
        </Button>
      )}
      {error && <p className="mt-6 text-red-600">{error}</p>}
    </div>
  </div>
);

export default LinkActionView;
