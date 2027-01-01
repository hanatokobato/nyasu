import SoundButton from '@/app/components/buttons/SoundButton';
import MerriamWebsterLogo from '@/app/components/MerriamWebsterLogo';
import { playSound } from '@/lib/playSound';
import { Card } from '@/types/api';

// The card of a word of the story, open under its sentence.
const StoryWord = ({ card }: { card: Card }) => {
  const { word, spelling, translate } = card.fields;

  return (
    <div className="my-2 rounded-card border-t-[5px] border-hero bg-white p-4 shadow-card">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2
          className="min-w-0 break-words text-[22px] font-extrabold"
          lang="en"
        >
          {word}
        </h2>
        {card.audioUrl && (
          <span className="flex shrink-0 items-center gap-3">
            <SoundButton onClick={() => playSound(card.audioUrl)} />
            <MerriamWebsterLogo audioSource={card.audioSource} />
          </span>
        )}
      </div>
      <p className="text-muted" lang="en">
        {spelling}
      </p>
      <p className="mt-2 inline-block rounded-full bg-tint-orange px-3 py-1 font-semibold text-action-dark">
        {translate}
      </p>
    </div>
  );
};

export default StoryWord;
