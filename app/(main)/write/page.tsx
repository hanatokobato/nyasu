'use client';

import { useState } from 'react';
import PageLoading from '@/app/components/PageLoading';
import { ActionLink } from '@/app/components/buttons/Button';
import { usePractice } from '@/hooks/learnings/usePractice';
import { ToastContainer } from 'react-toastify';
import WriteWord from './components/WriteWord';

// Đặt câu: one of the learner's words at a time, to write a sentence with.
const Write = () => {
  const { cards, failed } = usePractice();
  // How many words went by. After the last word, the list starts again.
  const [passed, setPassed] = useState(0);

  if (!cards && !failed) return <PageLoading />;

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-8 max-lg:py-5">
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      <h1 className="text-2xl font-extrabold">Đặt câu</h1>
      {!cards ? (
        <p className="text-muted">Chưa tải được từ, bạn thử lại sau nhé.</p>
      ) : cards.length === 0 ? (
        <>
          <p className="text-muted">Bạn chưa có từ nào để đặt câu.</p>
          <ActionLink href="/decks" className="w-60">
            HỌC TỪ MỚI →
          </ActionLink>
        </>
      ) : (
        <WriteWord
          key={passed}
          card={cards[passed % cards.length]}
          onNext={cards.length > 1 ? () => setPassed(passed + 1) : undefined}
        />
      )}
    </div>
  );
};

export default Write;
