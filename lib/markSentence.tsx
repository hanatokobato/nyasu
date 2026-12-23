import { escapeRegExp } from 'lodash';
import React, { Fragment } from 'react';

const MARKED = /\*\*(.*?)\*\*/;

export const hasMark = (sentence: string): boolean => MARKED.test(sentence);

// The sentence with the word in **marks**: as saved when it has marks, else
// with every whole "word" marked. It stays unmarked when the word isn't there
// in that form. No lookbehind: older iPhones can't read one.
export const withMarks = (sentence: string, word: string): string => {
  const wanted = word.trim();
  if (wanted === '' || hasMark(sentence)) return sentence;
  return sentence.replace(
    new RegExp(
      `(^|[^\\p{L}\\p{N}'’-])(${escapeRegExp(wanted)})(?!['’-]?[\\p{L}\\p{N}])`,
      'giu'
    ),
    '$1**$2**'
  );
};

// Puts mark(word) in place of each **word**, as React nodes so that card text
// is never parsed as HTML. split() keeps the captured words at odd indexes.
export const markSentence = (
  sentence: string,
  mark: (word: string) => React.ReactNode
): React.ReactNode[] =>
  sentence
    .split(MARKED)
    .map((part, i) => (
      <Fragment key={i}>{i % 2 === 1 ? mark(part) : part}</Fragment>
    ));
