import React from 'react';
import { WordSuggestion } from '@/types/api';

// The text around the word to use instead.
const AROUND_WORD: Partial<Record<WordSuggestion['reason'], string[]>> = {
  other_form: ['Dạng gốc: ', ''],
  misspelled: ['Có phải bạn muốn viết: ', '?'],
  not_english: ['Từ tiếng Anh: ', ''],
};
const SEVERAL_WORDS =
  'Mỗi thẻ chỉ nên có một từ. Bạn tạo thẻ riêng cho từng từ nhé.';
const UNKNOWN = 'Không tìm thấy từ này.';

interface IProps {
  suggestion: WordSuggestion;
  // While the AI writes: the line stays, and its button does nothing.
  disabled: boolean;
  onUse: (word: string, meaning?: string) => void;
}

const WordSuggestionLine = ({ suggestion, disabled, onUse }: IProps) => {
  const { reason, word, translate } = suggestion;
  const around = AROUND_WORD[reason];
  if (!around || !word)
    return (
      <p className="mt-2">
        {reason === 'several_words' ? SEVERAL_WORDS : UNKNOWN}
      </p>
    );
  return (
    <p className="mt-2">
      {around[0]}
      <b className="text-navy" lang="en">
        {word}
      </b>
      {around[1]}
      {translate && ` ${translate}`}
      {' · '}
      <button
        type="button"
        onClick={disabled ? undefined : () => onUse(word, translate)}
        aria-disabled={disabled}
        className="rounded-sm font-semibold text-navy underline decoration-muted/40 underline-offset-2 hover:decoration-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 aria-disabled:cursor-wait aria-disabled:opacity-50"
      >
        Dùng từ này
      </button>
    </p>
  );
};

export default WordSuggestionLine;
