'use client';

import { useRouter } from 'next/navigation';
import Countdown, { CountdownRendererFn } from 'react-countdown';

interface IProps {
  date: Date;
}

const WaitReviewBtn = ({ date }: IProps) => {
  const router = useRouter();
  const renderer: CountdownRendererFn = ({
    days,
    hours,
    minutes,
    seconds,
    completed,
  }) => {
    if (completed) {
      router.refresh();
    } else if (days > 0) {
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
      Ôn tập sau <Countdown date={date} renderer={renderer} />
    </p>
  );
};

export default WaitReviewBtn;
