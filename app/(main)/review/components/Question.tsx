import { Card as ICard } from '@/types/api';
import MerriamWebsterLogo from '@/app/components/MerriamWebsterLogo';
import SoundButton from '@/app/components/buttons/SoundButton';
import { markSentence, withMarks } from '@/lib/markSentence';
import { playSound } from '@/lib/playSound';
import React, { ForwardedRef, useCallback, useEffect } from 'react';

interface IProps {
  card: ICard;
  quizType: string;
}

// The ref is on the box with the question, without the title above it.
const Question = (
  { card, quizType }: IProps,
  ref: ForwardedRef<HTMLDivElement>
) => {
  const playAudio = useCallback(
    (e: any) => {
      e.stopPropagation();

      playSound(card.audioUrl);
    },
    [card.audioUrl]
  );

  const { word, example } = card.fields;
  let question: React.ReactNode = '';
  switch (quizType) {
    case 'translate':
      question = (
        <span lang="en">
          {markSentence(withMarks(example.sentence, word), (marked) => (
            <span className="border-b-2 border-navy">{marked}</span>
          ))}
        </span>
      );
      break;
    case 'fillblank':
      question = (
        <span lang="en">
          {markSentence(withMarks(example.sentence, word), () => '______')}
        </span>
      );
      break;
    case 'freeinput':
      question = (
        <div className="flex items-center justify-center gap-3">
          <SoundButton onClick={playAudio} />
          <MerriamWebsterLogo audioSource={card.audioSource} />
        </div>
      );
      break;
    case 'fillinput':
      question = <span className="font-bold">{card.fields.translate}</span>;
      break;
  }

  useEffect(() => {
    if (quizType === 'freeinput') {
      playSound(card.audioUrl);
    }
  }, [quizType, card.audioUrl]);

  return (
    <div>
      {['translate', 'fillblank'].includes(quizType) && (
        <p className="mb-3 text-center text-2xl font-bold text-muted">
          Chọn từ thích hợp điền vào chỗ trống
        </p>
      )}
      <div
        ref={ref}
        className="rounded-card border-t-[5px] border-hero bg-white px-6 py-5 text-center text-[19px] font-semibold text-navy shadow-card"
      >
        {question}
      </div>
    </div>
  );
};

export default React.forwardRef(Question);
