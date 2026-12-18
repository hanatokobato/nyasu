'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import NyasuImage from '@/app/components/NyasuImage';
import Button from '@/app/components/buttons/Button';

// Production hides why a page failed, so every failure gets the same text.
// "THỬ LẠI" reloads: Next's reset() alone would show the failed page again
// without fetching its data.
export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-8 text-center">
      <NyasuImage size={180} alt="" />
      <h1 className="mt-4 text-2xl font-extrabold">Ối, có lỗi rồi!</h1>
      <p className="mt-2 text-muted">
        Nyasu chưa tải được trang này. Bạn thử lại sau ít phút nhé.
      </p>
      <Button
        type="button"
        className="mt-6 w-60"
        onClick={() => window.location.reload()}
      >
        THỬ LẠI
      </Button>
      {pathname !== '/' && (
        <Link href="/" className="mt-4 font-bold text-muted underline">
          Về trang chủ
        </Link>
      )}
    </div>
  );
}
