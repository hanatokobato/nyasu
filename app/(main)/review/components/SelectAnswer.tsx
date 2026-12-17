'use client';

import { Card as ICard } from '@/types/api';
import { Result } from '@/lib/resultText';
import React, { useCallback, useState, useEffect } from 'react';

interface IProps {
  value?: string;
  options: ICard[];
  quizType: string;
  onSelected?: (selection: string | null) => void;
  result?: Result;
  disabled?: boolean;
}

const optionColors = {
  idle: 'border-line bg-white text-navy',
  picked: 'border-navy bg-navy text-white',
  right: 'border-correct bg-correct text-white',
  wrong: 'border-incorrect bg-incorrect text-white',
};

const SelectAnswer = ({
  options,
  quizType,
  onSelected,
  value,
  result,
  disabled,
}: IProps) => {
  const [selected, setSelected] = useState<string | undefined>(value);

  const selectHandler = useCallback(
    (selection: string) => {
      setSelected(selection);
      if (onSelected) onSelected(selection);
    },
    [onSelected]
  );

  useEffect(() => {
    setSelected(value);
  }, [value]);

  return (
    <div
      className={`grid gap-3 ${
        quizType === 'translate' ? 'grid-cols-1' : 'grid-cols-2'
      }`}
    >
      {options.map((card, i) => {
        const isPicked = selected === card.id;
        return (
          <button
            key={i}
            type="button"
            aria-pressed={isPicked}
            disabled={disabled}
            className={`min-h-[56px] break-words rounded-button border-2 px-4 py-3 text-center font-semibold ${
              optionColors[isPicked ? (result ?? 'picked') : 'idle']
            }`}
            onClick={() => selectHandler(card.id)}
            lang={quizType === 'translate' ? undefined : 'en'}
          >
            {quizType === 'translate'
              ? card.fields.translate
              : card.fields.word}
          </button>
        );
      })}
    </div>
  );
};

export default SelectAnswer;
