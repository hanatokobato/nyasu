import NyasuImage from '@/app/components/NyasuImage';

interface IProps {
  streakDays: number;
  studiedToday: boolean;
}

const HomeHero = ({ streakDays, studiedToday }: IProps) => {
  return (
    <div className="relative min-h-[140px] rounded-hero bg-hero-gradient p-5 pr-32 shadow-card">
      {/* Clips only the ring, so Nyasu can still reach past the card's edge. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden rounded-hero"
      >
        <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full border-[18px] border-white/25" />
      </div>
      <div className="relative">
        <p className="text-xs font-extrabold text-navy/75">No. 052</p>
        <h1 className="text-[28px] font-extrabold leading-tight">Nyasu</h1>
        {streakDays > 0 && (
          <p className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-sm font-extrabold">
            🔥 Chuỗi {streakDays} ngày
          </p>
        )}
        {!studiedToday && (
          <p className="mt-2 text-sm font-semibold">
            Học hoặc ôn tập hôm nay để {streakDays > 0 ? 'giữ' : 'bắt đầu'}{' '}
            chuỗi.
          </p>
        )}
      </div>
      <NyasuImage
        size={120}
        alt=""
        priority
        className="absolute -bottom-3 -right-2"
      />
    </div>
  );
};

export default HomeHero;
