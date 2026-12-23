import { lowerCase, toLower } from 'lodash';

// Capitals, accents and punctuation don't count in a typed answer. toLower
// goes first: lowerCase alone reads "iPhone" as two words, "i phone".
const plain = (text?: string) => lowerCase(toLower(text));

export const isSameAnswer = (typed?: string, word?: string): boolean =>
  plain(typed) === plain(word);
