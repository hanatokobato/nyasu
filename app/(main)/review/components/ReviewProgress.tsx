import NyasuImage from '@/app/components/NyasuImage';

export const progressPercent = (done: number, total: number): number =>
  total === 0
    ? 0
    : Math.min(100, Math.max(0, Math.round((done / total) * 100)));

interface IProps {
  done: number;
  total: number;
}

const ReviewProgress = ({ done, total }: IProps) => {
  const percent = progressPercent(done, total);

  return (
    <div className="flex min-h-[38px] items-center gap-3">
      <div
        role="progressbar"
        aria-label="Tiến độ ôn tập"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="relative h-2.5 flex-1 rounded-full bg-line"
      >
        <div
          className="h-full rounded-full bg-action-gradient transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
        {/* Centered on the fill's end, but never past either end of the track. */}
        <span
          className="absolute top-1/2 -translate-y-1/2 transition-[left] duration-300"
          style={{
            left: `clamp(0px, calc(${percent}% - 19px), calc(100% - 38px))`,
          }}
        >
          <NyasuImage size={38} alt="" />
        </span>
      </div>
      <span className="text-sm font-extrabold tabular-nums text-muted">
        {done} / {total}
      </span>
    </div>
  );
};

export default ReviewProgress;
