import Link from 'next/link';

// Outlined like Đặt câu's: due words come first on home.
const StoryBox = () => (
  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-card bg-white p-5 shadow-card">
    <h2 className="text-lg font-extrabold leading-snug">Truyện hôm nay</h2>
    <Link
      href="/story"
      className="inline-flex h-11 items-center rounded-full border-2 border-line px-6 font-bold hover:border-navy max-sm:w-full max-sm:justify-center"
    >
      ĐỌC TRUYỆN →
    </Link>
  </div>
);

export default StoryBox;
