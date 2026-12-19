'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Countdown from 'react-countdown';
import { AiOutlineClockCircle } from 'react-icons/ai';

interface IProps {
  date: Date;
}

const twoDigits = (n: number) => String(n).padStart(2, '0');

// The time left as 01:05:28, or as days and hours for a wait of a day or
// more. At zero it shows 00:00:00 until the due words arrive.
export const waitText = ({
  days,
  hours,
  minutes,
  seconds,
}: {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}) =>
  days > 0
    ? // hours leaves out whole days, which reviews now often wait.
      `${days} ngày ${hours} giờ`
    : [hours, minutes, seconds].map(twoDigits).join(':');

// Be Vietnam Pro has no tabular digits (tabular-nums changes nothing), so
// each digit gets a box as wide as a 0. The time then keeps one width as it
// ticks, instead of the centered line moving every second.
const steadyDigits = (text: string) =>
  text.split('').map((char, i) =>
    /\d/.test(char) ? (
      <span key={i} className="inline-block w-[1ch] text-center">
        {char}
      </span>
    ) : (
      char
    )
  );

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

  // A status, not a button: there is nothing to press until the time comes.
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-2 text-muted">
      <AiOutlineClockCircle aria-hidden="true" className="h-5 w-5 shrink-0" />
      <span className="font-semibold">Ôn tập sau</span>
      <span className="text-[22px] font-extrabold text-navy">
        <Countdown
          date={date}
          renderer={(time) => steadyDigits(waitText(time))}
          onComplete={() => setIsDue(true)}
        />
      </span>
    </p>
  );
};

export default WaitReviewBtn;
