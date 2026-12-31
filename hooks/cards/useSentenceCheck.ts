import { SentenceCheck } from '@/types/api';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { buildApiClient } from '../../lib/apiClient';
import { aiErrorMessage } from '../../lib/apiError';

const apiClient = buildApiClient();

const FAILED = 'Chưa kiểm tra được, bạn thử lại sau nhé.';

const useSentenceCheck = (cardId: string) => {
  const [check, setCheck] = useState<SentenceCheck>();
  const [loading, setLoading] = useState<boolean>(false);
  // False once the learner went on to another word: a late answer, or its
  // error, is no longer about what they see.
  const shown = useRef(false);

  useEffect(() => {
    shown.current = true;
    return () => {
      shown.current = false;
    };
  }, []);

  // One request per press: nothing retries on its own.
  const send = useCallback(
    async (sentence: string) => {
      setLoading(true);
      try {
        const response = await apiClient.postApiV1CardsIdSentenceCheck(cardId, {
          sentence,
        });
        if (shown.current) setCheck(response.data.data.check);
      } catch (e) {
        if (shown.current) toast(aiErrorMessage(e, FAILED), { type: 'error' });
      } finally {
        if (shown.current) setLoading(false);
      }
    },
    [cardId]
  );

  const clear = useCallback(() => setCheck(undefined), []);

  return { check, loading, send, clear };
};

export { useSentenceCheck };
