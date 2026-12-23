import { useCallback, useEffect, useState } from 'react';
import { FoundCard } from '@/types/api';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

export type WordSearch =
  | { state: 'empty' }
  | { state: 'searching' }
  | { state: 'failed' }
  | { state: 'found'; cards: FoundCard[]; total: number };

// The cards of every deck that match the search, asked for again when it
// changes and on retry.
const useWordSearch = (search: string) => {
  const [result, setResult] = useState<WordSearch>({
    state: search === '' ? 'empty' : 'searching',
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (search === '') {
      setResult({ state: 'empty' });
      return;
    }
    setResult({ state: 'searching' });
    // An answer that comes after the search changed belongs to another one.
    let current = true;
    const ask = async () => {
      try {
        const response = await apiClient.getApiV1CardsSearch(search);
        const { cards, total } = response.data.data;
        if (current) setResult({ state: 'found', cards, total });
      } catch {
        if (current) setResult({ state: 'failed' });
      }
    };
    ask();
    return () => {
      current = false;
    };
  }, [search, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { result, retry };
};

export { useWordSearch };
