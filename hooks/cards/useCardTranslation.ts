import { CardTranslation, ErrorResponse } from '@/types/api';
import { isAxiosError } from 'axios';
import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const FAILED = 'Chưa giải thích được, bạn thử lại sau nhé.';

// The API writes the free-quota message (429) for the learner; every other
// failure gets FAILED.
const failureMessage = (e: unknown): string =>
  (isAxiosError<ErrorResponse>(e) &&
    e.response?.status === 429 &&
    e.response.data?.errors?.[0]?.message) ||
  FAILED;

const useCardTranslation = (cardId: string) => {
  const [translation, setTranslation] = useState<CardTranslation>();
  const [loading, setLoading] = useState<boolean>(false);

  // One request per press: nothing retries on its own.
  const explain = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.postApiV1CardsIdTranslation(cardId);
      setTranslation(response.data.data.translation);
    } catch (e) {
      toast(failureMessage(e), { type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [cardId]);

  return { translation, loading, explain };
};

export { useCardTranslation };
