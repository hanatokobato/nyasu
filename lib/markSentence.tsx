import React, { Fragment } from 'react';

// Puts mark(word) in place of each **word**, as React nodes so that card text
// is never parsed as HTML. split() keeps the captured words at odd indexes.
export const markSentence = (
  sentence: string,
  mark: (word: string) => React.ReactNode
): React.ReactNode[] =>
  sentence
    .split(/\*\*(.*?)\*\*/)
    .map((part, i) => (
      <Fragment key={i}>{i % 2 === 1 ? mark(part) : part}</Fragment>
    ));
