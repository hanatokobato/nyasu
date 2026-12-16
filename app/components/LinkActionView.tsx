import React from 'react';
import AuthCard from '@/app/components/AuthCard';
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
  <div className="flex min-h-full-minus-header items-center justify-center bg-navy bg-stripes px-4 py-16">
    <AuthCard>
      <div className="text-center">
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
        {error && <p className="mt-6 text-incorrect">{error}</p>}
      </div>
    </AuthCard>
  </div>
);

export default LinkActionView;
