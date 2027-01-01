import { keyBy } from 'lodash';
import { KeyboardEvent, useState } from 'react';
import NyasuImage from '@/app/components/NyasuImage';
import PokemonImage from '@/app/components/PokemonImage';
import Button from '@/app/components/buttons/Button';
import { DailyStory } from '@/types/api';
import StoryWord from './StoryWord';

const HERO_SIZE = 96;

interface IWordProps {
  isOpen: boolean;
  onPress: () => void;
  children: string;
}

// Not a <button>: that is a box of its own in the line, so a full stop after it
// could start a line, and a long phrase could not go on to the next one.
const Word = ({ isOpen, onPress, children }: IWordProps) => {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    // Space would scroll the page.
    e.preventDefault();
    if (!e.repeat) onPress();
  };

  return (
    <span
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      className="cursor-pointer py-1 font-bold underline decoration-dotted decoration-2 underline-offset-4 hover:text-action-dark aria-expanded:text-action-dark"
      onClick={onPress}
      onKeyDown={onKeyDown}
    >
      {children}
    </span>
  );
};

// The story of the day. A tap on one of the learner's words opens its card. The
// AI's text is only ever text: never HTML.
const Story = ({ story }: { story: DailyStory }) => {
  const { hero, sentences } = story;
  // The word whose card is open, as "sentence-part": a story can hold the same
  // word twice.
  const [openPart, setOpenPart] = useState<string>();
  const [translated, setTranslated] = useState(false);
  const cards = keyBy(story.cards, 'id');

  return (
    <>
      <div className="rounded-card bg-white p-5 shadow-card [overflow-wrap:anywhere]">
        {/* No alt: the story names its hero. */}
        {hero.pokemon_id ? (
          <PokemonImage
            id={hero.pokemon_id}
            size={HERO_SIZE}
            className="mx-auto"
          />
        ) : (
          <NyasuImage size={HERO_SIZE} alt="" className="mx-auto" />
        )}
        <ul className="mt-4 flex flex-col gap-3">
          {sentences.map(({ parts, translate }, i) => {
            const open = parts.find((_, j) => openPart === `${i}-${j}`);
            const card = open?.card_id ? cards[open.card_id] : undefined;
            return (
              <li key={i}>
                <p lang="en" className="text-lg leading-8">
                  {parts.map(({ text, card_id }, j) => {
                    if (!card_id || !cards[card_id]) return text;
                    const part = `${i}-${j}`;
                    const isOpen = part === openPart;
                    return (
                      <Word
                        key={j}
                        isOpen={isOpen}
                        onPress={() => setOpenPart(isOpen ? undefined : part)}
                      >
                        {text}
                      </Word>
                    );
                  })}
                </p>
                {card && <StoryWord card={card} />}
                {translated && <p className="text-muted">{translate}</p>}
              </li>
            );
          })}
        </ul>
      </div>
      <Button
        type="button"
        className="w-full max-w-xs"
        onClick={() => setTranslated(!translated)}
      >
        {translated ? 'ẨN BẢN DỊCH' : 'XEM BẢN DỊCH'}
      </Button>
    </>
  );
};

export default Story;
