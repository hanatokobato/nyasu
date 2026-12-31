import Link from 'next/link';

// Outlined, not filled: due words come first on home.
const WriteBox = () => (
  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-card bg-white p-5 shadow-card">
    <h2 className="text-lg font-extrabold leading-snug">
      Đặt câu với một từ của bạn
    </h2>
    <Link
      href="/write"
      className="inline-flex h-11 items-center rounded-full border-2 border-line px-6 font-bold hover:border-navy max-sm:w-full max-sm:justify-center"
    >
      VIẾT CÂU →
    </Link>
  </div>
);

export default WriteBox;
