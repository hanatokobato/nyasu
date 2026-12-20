import { DeckDetail, ErrorResponse } from '@/types/api';
import { isAxiosError } from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { buildApiClient } from '../../lib/apiClient';

const apiClient = buildApiClient();

const FAILED = 'Chưa tạo được ảnh, bạn thử lại sau nhé.';
const ASK_EVERY_MS = 3000;
// 40 × 3 s = 2 minutes.
const ASK_AT_MOST = 40;

// The API writes the free-quota message (429) for the admin; every other
// failure gets FAILED.
const failureMessage = (e: unknown): string =>
  (isAxiosError<ErrorResponse>(e) &&
    e.response?.status === 429 &&
    e.response.data?.errors?.[0]?.message) ||
  FAILED;

const useDeckPhoto = () => {
  const [loading, setLoading] = useState<boolean>(false);

  // One request per press. Resolves to the number of decks queued for a
  // picture, or to undefined once the toast has said it failed.
  const makePhotos = useCallback(async (): Promise<number | undefined> => {
    setLoading(true);
    try {
      const response = await apiClient.postApiV1DecksPhotos();
      return response.data.data.queued;
    } catch {
      toast(FAILED, { type: 'error' });
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  // One request per press, which waits for the picture. Resolves to the deck
  // with its new picture, or to undefined once the toast has said why it
  // failed.
  const makePhoto = useCallback(
    async (deckId: string): Promise<DeckDetail | undefined> => {
      setLoading(true);
      try {
        const response = await apiClient.postApiV1DecksIdPhoto(deckId);
        return response.data.data.deck;
      } catch (e) {
        toast(failureMessage(e), { type: 'error' });
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { loading, makePhotos, makePhoto };
};

// While `pending` is true, calls `reload` every 3 s, at most 40 times; each
// new stretch of pending counts from 0. A failed reload changes nothing, and
// the next one tries again.
const useAskAgain = (pending: boolean, reload: () => Promise<unknown>) => {
  const latestReload = useRef(reload);
  useEffect(() => {
    latestReload.current = reload;
  });

  useEffect(() => {
    if (!pending) return;
    let asked = 0;
    const timer = setInterval(() => {
      asked += 1;
      if (asked >= ASK_AT_MOST) clearInterval(timer);
      latestReload.current().catch(() => undefined);
    }, ASK_EVERY_MS);
    return () => clearInterval(timer);
  }, [pending]);
};

export { useDeckPhoto, useAskAgain };
