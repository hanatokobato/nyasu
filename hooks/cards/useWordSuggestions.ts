import { CardFill, ErrorResponse } from '@/types/api';
import { isAxiosError } from 'axios';
import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const FAILED = 'Chưa gợi ý được, bạn thử lại sau nhé.';

// The API writes the free-quota message (429) for the admin; every other
// failure gets FAILED. A copy of useCardFill's: sharing it would change the
// shipped hooks.
const failureMessage = (e: unknown): string =>
  (isAxiosError<ErrorResponse>(e) &&
    e.response?.status === 429 &&
    e.response.data?.errors?.[0]?.message) ||
  FAILED;

const useWordSuggestions = () => {
  const [loading, setLoading] = useState<boolean>(false);

  // One request per press: nothing retries on its own. Resolves to the
  // suggestions, possibly none, or to undefined once the toast has said why
  // it failed.
  const suggest = useCallback(
    async (
      deckId: string,
      hint: string,
      exclude: string[]
    ): Promise<CardFill[] | undefined> => {
      setLoading(true);
      try {
        const response = await apiClient.postApiV1DecksIdSuggestions(deckId, {
          hint,
          exclude,
        });
        return response.data.data.suggestions;
      } catch (e) {
        toast(failureMessage(e), { type: 'error' });
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { loading, suggest };
};

export { useWordSuggestions };
