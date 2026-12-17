import { ActionLink } from '@/app/components/buttons/Button';
import WaitReviewBtn from './WaitReviewBtn';

interface IProps {
  currCount: number;
  waitCount: number;
  upcoming: string;
}

const DueSummary = ({ currCount, waitCount, upcoming }: IProps) => {
  return (
    <div className="rounded-card bg-white p-5 text-center shadow-card">
      {currCount > 0 ? (
        <>
          <p className="text-[22px] font-extrabold">{currCount} từ</p>
          <p className="text-muted">
            cần ôn tập ngay
            {waitCount > 0 && ` · chuẩn bị ôn tập: ${waitCount} từ`}
          </p>
          <ActionLink href="/review" className="mt-4 w-60">
            ÔN TẬP NGAY →
          </ActionLink>
        </>
      ) : (
        <>
          {/* A new time starts a new countdown: once finished, react-countdown
              doesn't restart, and the old one would keep asking the server. */}
          <WaitReviewBtn key={upcoming} date={new Date(upcoming)} />
          {waitCount > 0 && (
            <p className="mt-3 text-muted">Chuẩn bị ôn tập: {waitCount} từ</p>
          )}
        </>
      )}
    </div>
  );
};

export default DueSummary;
