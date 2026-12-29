'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { useLearnings } from '@/hooks/learnings/useLearnings';
import { useBattleFoe } from '@/hooks/pokedex/useBattleFoe';
import QuizRound, { QuizResult } from './components/QuizRound';

const Review = () => {
  const router = useRouter();
  const battle = useBattleFoe('review');
  const {
    reviews,
    randomCards,
    loadReviews,
    loadRandomCards,
    updateLearnings,
  } = useLearnings();

  useEffect(() => {
    loadReviews();
    loadRandomCards();
  }, [loadReviews, loadRandomCards]);

  const storeLearnings = useCallback(
    async (results: QuizResult[]) => {
      if (results.length > 0) {
        await updateLearnings({
          passedCards: results.filter((r) => r.firstTry).map((r) => r.id),
          failedCards: results.filter((r) => !r.firstTry).map((r) => r.id),
        });

        // Without it, Next's client cache can show home from before the save.
        router.refresh();
      }
      router.push('/');
    },
    [router, updateLearnings]
  );

  return (
    <QuizRound
      cards={reviews}
      choices={randomCards}
      battle={battle}
      onQuestion={loadRandomCards}
      onEnd={storeLearnings}
    />
  );
};

export default Review;
