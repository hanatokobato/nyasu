// Helpers for the repeated-word line under Từ (SPEC-repeated-word.md). No
// imports, so the end-to-end harness compiles and checks this file on its own.

// Two words match when they are equal in one Unicode form, trimmed, with each
// run of spaces as one, ignoring capitals, the kind of apostrophe, and a hyphen
// for a space: the API's wordKey rule (A3).
export const normalWord = (value: unknown): string =>
  String(value ?? '')
    .replace(/[‘’]/g, "'")
    .replace(/[-\u2010\u2011]/g, ' ')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

// A card that already has the word, as GET /cards/same-word sends it.
export interface SameWordCard {
  id: string;
  deck_id: string;
  deck_name: string;
  translate: string;
}

// One meaning in the line: the card's Dịch nghĩa as saved, and its deck.
export interface SameWordItem {
  id: string;
  translate: string;
  deck: string;
}

export const THIS_DECK = 'chủ đề này';

// A card as the review offers it as an answer.
export interface ChoiceCard {
  id: string;
  fields: { word: string; translate: string };
}

// The review's wrong answers for a question, from the random cards in the
// order given, so that no two buttons show the same word or meaning: never
// the question itself, a card with its word or its meaning, or a card with
// the word or meaning of one kept already. Cards saved before cards had
// fields (2023-07) have no word or meaning to show, so they are left out too.
// Keeps the first max.
export const answerChoices = <T extends ChoiceCard>(
  question: T,
  randomCards: T[],
  max = 3
): T[] => {
  const ids = new Set([question.id]);
  const words = new Set([normalWord(question.fields.word)]);
  const meanings = new Set([normalWord(question.fields.translate)]);
  const kept: T[] = [];
  for (const card of randomCards) {
    if (kept.length === max) break;
    const savedWord: unknown = card.fields?.word;
    const savedMeaning: unknown = card.fields?.translate;
    if (typeof savedWord !== 'string' || typeof savedMeaning !== 'string')
      continue;
    const word = normalWord(savedWord);
    const meaning = normalWord(savedMeaning);
    if (ids.has(card.id) || words.has(word) || meanings.has(meaning)) continue;
    kept.push(card);
    ids.add(card.id);
    words.add(word);
    meanings.add(meaning);
  }
  return kept;
};

// The line's meanings, without the card being edited: this deck's cards
// first, newest first as the API sends them, then the other decks by name.
export const sameWordLine = (
  cards: SameWordCard[],
  deckId?: string,
  exceptId?: string
): SameWordItem[] => {
  const kept = cards.filter((card) => card.id !== exceptId);
  const isHere = (card: SameWordCard) =>
    deckId !== undefined && card.deck_id === deckId;
  const elsewhere = kept
    .filter((card) => !isHere(card))
    .sort((a, b) => a.deck_name.localeCompare(b.deck_name, 'vi'));
  return [
    ...kept.filter(isHere).map((card) => ({
      id: card.id,
      translate: card.translate,
      deck: THIS_DECK,
    })),
    ...elsewhere.map((card) => ({
      id: card.id,
      translate: card.translate,
      deck: card.deck_name,
    })),
  ];
};
