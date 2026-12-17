'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Countdown, { CountdownRendererFn } from 'react-countdown';

interface IProps {
  date: Date;
}

// How often to ask again while the server, its clock behind this one, still
// has nothing due.
const RETRY_MS = 30 * 1000;

const WaitReviewBtn = ({ date }: IProps) => {
  const router = useRouter();
  const [isDue, setIsDue] = useState(false);

  // At zero, load home again: it then shows the words to review. Never from
  // render, which runs again on every refresh.
  useEffect(() => {
    if (!isDue) return;
    router.refresh();
    const timer = setInterval(() => router.refresh(), RETRY_MS);
    return () => clearInterval(timer);
  }, [isDue, router]);

  // At zero it shows 00: 00: 00 until the due words arrive.
  const renderer: CountdownRendererFn = ({ days, hours, minutes, seconds }) => {
    if (days > 0) {
      // hours leaves out whole days, which reviews now often wait.
      return `${days} ngày ${hours} giờ`;
    } else {
      return (
        <>
          <span>
            {hours.toLocaleString(undefined, { minimumIntegerDigits: 2 })}
          </span>
          :&nbsp;
          <span>
            {minutes.toLocaleString(undefined, { minimumIntegerDigits: 2 })}
          </span>
          :&nbsp;
          <span>
            {seconds.toLocaleString(undefined, { minimumIntegerDigits: 2 })}
          </span>
        </>
      );
    }
  };

  // A status, not a button: there is nothing to press until the time comes.
  return (
    <p className="mx-auto min-h-[48px] w-fit max-w-full rounded-button bg-line px-8 py-2.5 text-center text-[19px] font-extrabold text-muted">
      Ôn tập sau{' '}
      <Countdown
        date={date}
        renderer={renderer}
        onComplete={() => setIsDue(true)}
      />
    </p>
  );
};

export default WaitReviewBtn;
