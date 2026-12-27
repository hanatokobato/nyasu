import React from 'react';

interface IProps {
  meanings: string[];
  // While the AI writes: the line stays, and its buttons do nothing.
  disabled: boolean;
  onUse: (meaning: string) => void;
}

// The word's other meanings after an AI fill (SPEC-meaning-list.md). Each one
// makes the AI write the card about it.
const OtherMeanings = ({ meanings, disabled, onUse }: IProps) => {
  if (meanings.length === 0) return null;
  return (
    <p className="mt-2">
      Nghĩa khác:{' '}
      {meanings.map((meaning, i) => (
        <React.Fragment key={meaning}>
          {i > 0 && ' · '}
          <button
            type="button"
            onClick={disabled ? undefined : () => onUse(meaning)}
            aria-disabled={disabled}
            className="rounded-sm text-left text-navy underline decoration-muted/40 underline-offset-2 hover:decoration-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 aria-disabled:cursor-wait aria-disabled:opacity-50"
          >
            {meaning}
          </button>
        </React.Fragment>
      ))}
    </p>
  );
};

export default OtherMeanings;
