import { CardFill, ErrorResponse } from '@/types/api';
import { isAxiosError } from 'axios';
import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const FAILED = 'Chưa điền được, bạn thử lại sau nhé.';

// The API writes the free-quota message (429) for the admin; every other
// failure gets FAILED.
const failureMessage = (e: unknown): string =>
  (isAxiosError<ErrorResponse>(e) &&
    e.response?.status === 429 &&
    e.response.data?.errors?.[0]?.message) ||
  FAILED;

const useCardFill = () => {
  const [loading, setLoading] = useState<boolean>(false);

  // One request per press: nothing retries on its own. Resolves to the draft
  // fields, or to undefined once the toast has said why it failed. The deck
  // lets the AI pick the meaning that fits it.
  const fill = useCallback(
    async (
      word: string,
      sentence: string,
      deckId?: string
    ): Promise<CardFill | undefined> => {
      setLoading(true);
      try {
        const response = await apiClient.postApiV1CardsFill({
          word,
          sentence,
          deck_id: deckId,
        });
        return response.data.data.fields;
      } catch (e) {
        toast(failureMessage(e), { type: 'error' });
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { loading, fill };
};

export { useCardFill };
