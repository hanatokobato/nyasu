import { useEffect, useState } from 'react';
import { SameWordCard } from '@/lib/sameWord';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

// The API answers 400 to a longer word (SPEC-repeated-word.md).
const MAX_WORD = 60;
// Asks once the admin stops typing for this long, not on every key.
const WAIT_MS = 400;

// The cards that already have the word, in any deck, for the line under Từ.
// A failed lookup shows nothing and no toast: the line is only a hint, and
// saving never waits for it.
const useSameWord = (word: string): SameWordCard[] => {
  const [cards, setCards] = useState<SameWordCard[]>([]);

  useEffect(() => {
    setCards([]);
    const typed = word.trim();
    if (typed === '' || typed.length > MAX_WORD) return;
    // An answer that comes after the word changed belongs to another word.
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const response = await apiClient.getApiV1CardsSameWord(typed);
        if (current) setCards(response.data.data.cards);
      } catch {
        if (current) setCards([]);
      }
    }, WAIT_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [word]);

  return cards;
};

export { useSameWord };
