'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { useCards } from '@/hooks/cards/useCards';
import { useLearnings } from '@/hooks/learnings/useLearnings';
import { useBattleFoe } from '@/hooks/pokedex/useBattleFoe';
import LearnRound from './components/LearnRound';

const Cards = () => {
  const router = useRouter();
  const battle = useBattleFoe('learning');
  const deckId = useSearchParams().get('deck_id') || undefined;
  const { learningCards, loadLearningCards } = useCards();
  const { postLearning } = useLearnings();

  useEffect(() => {
    loadLearningCards(deckId!);
  }, [loadLearningCards, deckId]);

  const storeLearnings = useCallback(
    async (cardIds: string[]) => {
      await postLearning({ deckId, cardIds });

      // Without it, Next's client cache can show home from before the save.
      router.refresh();
      router.push('/');
    },
    [router, deckId, postLearning]
  );

  return (
    <LearnRound cards={learningCards} battle={battle} onEnd={storeLearnings} />
  );
};

export default Cards;
