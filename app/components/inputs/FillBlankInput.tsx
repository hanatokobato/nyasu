import { range } from 'lodash';
import { KeyboardEvent, useRef, useState } from 'react';

interface IProps {
  word: string;
  // The letters typed so far with the word's spaces in their places, '' with
  // no letter.
  onChange?: (typed: string) => void;
  onSubmit: () => void;
  readOnly?: boolean;
}

// A box for each letter of the word, and a gap instead of a space. The boxes
// keep their letters: give each question a key of its own.
const FillBlankInput = ({ word, onChange, onSubmit, readOnly }: IProps) => {
  const [letters, setLetters] = useState<Record<number, string>>({});
  const inputs = useRef<Record<number, HTMLInputElement | null>>({});
  // The places of each word's letters: 0 to 2 and 4 to 8 in "ice cream".
  const words = Array.from(word.matchAll(/\S+/g), (part) =>
    range(part.index!, part.index! + part[0].length)
  );
  const places = words.flat();

  const write = (place: number, letter: string) => {
    const next = { ...letters, [place]: letter };
    setLetters(next);
    const typed = word.replace(/\S/g, (_, i: number) => next[i] ?? '');
    onChange?.(typed.trim() && typed);
  };

  const changeHandler = (place: number, value: string) => {
    // The space bar does nothing: the gap is there already.
    if (value && !value.trim()) return;

    write(place, value);
    if (value) inputs.current[places[places.indexOf(place) + 1]]?.focus();
  };

  const keyDownHandler = (
    place: number,
    e: KeyboardEvent<HTMLInputElement>
  ) => {
    const before = places[places.indexOf(place) - 1];
    // readOnly blocks typing, not this: it empties the previous box in code.
    if (
      e.key === 'Backspace' &&
      !readOnly &&
      !letters[place] &&
      before !== undefined
    ) {
      e.preventDefault();
      write(before, '');
      inputs.current[before]?.focus();
    }

    if (e.key === 'Enter') {
      onSubmit();
      inputs.current[places[0]]?.focus();
    }
  };

  return (
    <div className="rounded-card bg-white px-5 py-4 text-center shadow-card">
      {/* With a single box, Enter submits the form and the page reloads.
          keyDownHandler already checks the answer. */}
      <form
        className="flex flex-wrap justify-center gap-x-6"
        onSubmit={(e) => e.preventDefault()}
      >
        {words.map((wordPlaces) => (
          <span key={wordPlaces[0]}>
            {wordPlaces.map((place) => (
              <input
                key={place}
                ref={(el) => {
                  inputs.current[place] = el;
                }}
                value={letters[place] ?? ''}
                className="mx-0.5 h-10 w-7 border-0 border-b-4 border-line bg-transparent pb-1 text-center text-xl text-navy focus:border-navy focus:outline-none"
                maxLength={1}
                readOnly={readOnly}
                // Each box is a field of its own, which a phone keyboard may
                // start with a capital.
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                onChange={(e) => changeHandler(place, e.target.value)}
                onKeyDown={(e) => keyDownHandler(place, e)}
                autoFocus={place === places[0]}
              />
            ))}
          </span>
        ))}
      </form>
    </div>
  );
};

export default FillBlankInput;
