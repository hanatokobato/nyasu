import { Card as ICard } from '@/types/api';
import MerriamWebsterLogo from '@/app/components/MerriamWebsterLogo';
import SoundButton from '@/app/components/buttons/SoundButton';
import { markSentence } from '@/lib/markSentence';
import Image from 'next/image';
import React, { useCallback, useEffect, useState } from 'react';
import AiTranslation from './AiTranslation';

interface IProps {
  card: ICard;
}

const Answer = ({ card }: IProps) => {
  const [isShowTrans, setIsShowTrans] = useState<boolean>(false);
  const [audio, setAudio] = useState<HTMLAudioElement | undefined>(
    card?.audioUrl ? new Audio(card?.audioUrl) : undefined
  );

  const playAudio = useCallback(
    (e: any) => {
      e.stopPropagation();

      setAudio(new Audio(card.audioUrl));
    },
    [card.audioUrl]
  );

  useEffect(() => {
    if (audio) {
      audio.play();
    }
  }, [audio]);

  return (
    <div className="rounded-card bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="min-w-0 break-words text-[26px] font-extrabold" lang="en">
          {card.fields.word}
        </p>
        {/* A card without audio has nothing to play. One group, so a word too
            long to share the line pushes the button and the logo down together. */}
        {card.audioUrl && (
          <span className="flex shrink-0 items-center gap-3">
            <SoundButton onClick={playAudio} />
            <MerriamWebsterLogo audioSource={card.audioSource} />
          </span>
        )}
      </div>
      <p className="text-muted" lang="en">
        {card.fields.spelling}
      </p>
      <p className="mt-3 inline-block rounded-full bg-tint-orange px-3 py-1 font-semibold text-action-dark">
        {card.fields.translate}
      </p>
      <div className="mt-4 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p lang="en">
            {markSentence(card.fields.example.sentence, (word) => (
              <b>{word}</b>
            ))}
          </p>
          {isShowTrans && (
            <p className="mt-1 text-muted">{card.fields.example.translate}</p>
          )}
        </div>
        <button
          type="button"
          aria-label="Xem bản dịch"
          aria-expanded={isShowTrans}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-line bg-white"
          onClick={() => setIsShowTrans((prev) => !prev)}
        >
          <Image alt="" width={24} height={24} src="/translate.svg" />
        </button>
      </div>
      <AiTranslation key={card.id} cardId={card.id} />
    </div>
  );
};

export default Answer;
