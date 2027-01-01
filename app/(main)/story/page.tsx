'use client';

import { useEffect, useState } from 'react';
import PageLoading from '@/app/components/PageLoading';
import Button, { ActionLink } from '@/app/components/buttons/Button';
import { useStory } from '@/hooks/learnings/useStory';
import Story from './components/Story';

// A saved story comes sooner than this; a new one takes the AI much longer.
const WRITING_AFTER_MS = 1000;

const Writing = () => {
  const [writing, setWriting] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWriting(true), WRITING_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <PageLoading />
      <p role="status" className="text-center text-muted">
        {writing && 'Đang viết truyện…'}
      </p>
    </div>
  );
};

// Truyện hôm nay: a short story with the learner's own words, a new one each day.
const StoryOfTheDay = () => {
  const { story, state, message, retry } = useStory();

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-8 max-lg:py-5">
      <div>
        <h1 className="text-2xl font-extrabold">Truyện hôm nay</h1>
        {state === 'ready' && (
          <p className="mt-1 text-sm text-muted">
            AI viết truyện này, nên có thể có lỗi.
          </p>
        )}
      </div>
      {state === 'loading' && <Writing />}
      {state === 'ready' && story && <Story story={story} />}
      {state === 'too_few' && (
        <>
          <p className="text-muted">Bạn cần học ít nhất 3 từ để có truyện.</p>
          <ActionLink href="/decks" className="w-60">
            HỌC TỪ MỚI →
          </ActionLink>
        </>
      )}
      {state === 'failed' && (
        <>
          <p role="alert" className="text-muted">
            {message}
          </p>
          <Button type="button" className="w-60" onClick={retry}>
            THỬ LẠI
          </Button>
        </>
      )}
    </div>
  );
};

export default StoryOfTheDay;
