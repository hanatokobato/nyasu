import { CardTranslation } from '@/types/api';
import { useCardTranslation } from '@/hooks/cards/useCardTranslation';
import React, { useEffect, useRef } from 'react';

interface IProps {
  cardId: string;
}

const Example = ({ en, vi }: { en: string; vi: string }) => (
  <div className="mt-4">
    <p className="text-base" lang="en">
      {en}
    </p>
    <p className="text-sm font-medium mt-1" lang="vi">
      {vi}
    </p>
  </div>
);

const Result = ({ translation }: { translation: CardTranslation }) => {
  const box = useRef<HTMLDivElement>(null);
  // The answer takes the place of the button that was pressed, so it takes
  // the focus as well.
  useEffect(() => box.current?.focus(), []);

  return (
    <div
      ref={box}
      tabIndex={-1}
      className="rounded-2xl bg-page px-5 py-4 text-navy outline-none"
    >
      <p className="text-sm font-bold" lang="vi">
        Giải thích bằng AI
      </p>
      <p className="text-base mt-2" lang="en">
        {translation.ipa}
      </p>
      <p className="text-base font-bold mt-1" lang="vi">
        {translation.meaning_vi}
      </p>
      <Example en={translation.example_en} vi={translation.example_vi} />
      <Example
        en={translation.extra_example_en}
        vi={translation.extra_example_vi}
      />
    </div>
  );
};

const AiTranslation = ({ cardId }: IProps) => {
  const { translation, loading, explain } = useCardTranslation(cardId);

  return (
    <div className="mt-5" aria-live="polite">
      {translation ? (
        <Result translation={translation} />
      ) : (
        // aria-disabled, not disabled: a disabled button loses the focus, and
        // after a failed try the learner should be able to press again.
        <button
          type="button"
          lang="vi"
          onClick={loading ? undefined : explain}
          aria-disabled={loading}
          className={`h-10 rounded-full border-2 border-line bg-white px-6 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy ${
            loading ? 'cursor-wait text-muted' : 'text-navy'
          }`}
        >
          {loading ? 'Đang giải thích…' : 'Giải thích bằng AI'}
        </button>
      )}
    </div>
  );
};

export default AiTranslation;
