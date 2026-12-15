import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const FAILED = 'Chưa tạo được âm thanh, bạn thử lại sau nhé.';

const useDeckAudio = () => {
  const [loading, setLoading] = useState<boolean>(false);

  // One request per press: nothing retries on its own. Resolves to the number
  // of cards queued for audio, or to undefined once the toast has said it
  // failed.
  const makeAudio = useCallback(
    async (deckId: string): Promise<number | undefined> => {
      setLoading(true);
      try {
        const response = await apiClient.postApiV1DecksIdAudio(deckId);
        return response.data.data.queued;
      } catch {
        toast(FAILED, { type: 'error' });
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { loading, makeAudio };
};

export { useDeckAudio };
