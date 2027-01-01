import { DailyStory } from '@/types/api';
import { useCallback, useEffect, useRef, useState } from 'react';
import { buildApiClient } from '../../lib/apiClient';
import { aiErrorMessage } from '../../lib/apiError';

const apiClient = buildApiClient();

const FAILED = 'Chưa viết được truyện, bạn thử lại sau nhé.';

type StoryState = 'loading' | 'ready' | 'too_few' | 'failed';

// The story of the day. The first request of a day waits for the AI, about half
// a minute; the API saves the story even when nobody waits any more.
const useStory = () => {
  const [story, setStory] = useState<DailyStory>();
  const [state, setState] = useState<StoryState>('loading');
  const [message, setMessage] = useState<string>();
  // False once the learner left the page: a late answer does nothing.
  const shown = useRef(false);
  const asking = useRef(false);

  // One request per press: nothing retries on its own.
  const ask = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    setState('loading');
    try {
      const response = await apiClient.postApiV1LearningsStory();
      if (!shown.current) return;
      const today = response.data.data.story;
      setStory(today);
      setState(today ? 'ready' : 'too_few');
    } catch (e) {
      if (!shown.current) return;
      setMessage(aiErrorMessage(e, FAILED));
      setState('failed');
    } finally {
      asking.current = false;
    }
  }, []);

  useEffect(() => {
    shown.current = true;
    ask();
    return () => {
      shown.current = false;
    };
  }, [ask]);

  return { story, state, message, retry: ask };
};

export { useStory };
