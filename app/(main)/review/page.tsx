'use client';

import { cloneDeep, isEmpty, sample, set, shuffle, uniqBy } from 'lodash';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  ChangeEvent,
  useRef,
} from 'react';
import Question from './components/Question';
import SelectAnswer from './components/SelectAnswer';
import LearnButton from '../../components/buttons/Button';
import Answer from '../cards/components/Answer';
import ResultBanner from '@/app/components/ResultBanner';
import { Result, reviewResult } from '@/lib/resultText';
import ReviewProgress from './components/ReviewProgress';
import BattleRow, { BattleSlot } from './components/BattleRow';
import { battleMoment, hpLeft } from '@/lib/battle';
import { useBattleFoe } from '@/hooks/pokedex/useBattleFoe';
import { useRouter } from 'next/navigation';
import { toast, ToastContainer } from 'react-toastify';
import GameInput from '@/app/components/inputs/TextInput';
import FillBlankInput from '@/app/components/inputs/FillBlankInput';
import { Card as ICard } from '@/types/api';
import { useLearnings } from '@/hooks/learnings/useLearnings';
import { answerChoices } from '@/lib/sameWord';
import { isSameAnswer } from '@/lib/sameAnswer';
import { hasMark, withMarks } from '@/lib/markSentence';

interface IPassedCard {
  id: string;
  attemptCount: number;
}

interface IReviewReviewing extends ICard {
  attemptCount: number;
}

// Each question shows one of these, picked at random.
const QUESTION_TYPES = ['translate', 'fillblank', 'freeinput', 'fillinput'];

const Review = () => {
  const router = useRouter();
  const { loading: battleLoading, foe, partner } = useBattleFoe('review');
  const [selectedAnswer, setSelectedAnswer] = useState<string>();
  const [answerText, setAnswerText] = useState<string>();
  const [passedCards, setPassedCards] = useState<IPassedCard[]>([]);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const submitBtnRef = useRef<HTMLButtonElement>(null);
  const {
    reviews: reviewCards,
    randomCards,
    loadReviews,
    loadRandomCards,
    updateLearnings,
  } = useLearnings();
  const [reviews, setReviews] = useState<IReviewReviewing[]>([]);

  // After KIỂM TRA the answer stays as checked: TIẾP TỤC saves that one.
  const selectAnswerHandler = useCallback(
    (selected: string | null) => {
      if (selected && !isSubmitted) setSelectedAnswer(selected);
    },
    [isSubmitted]
  );

  const checkAnswerHandler = useCallback(() => {
    if (selectedAnswer && !isSubmitted) {
      setIsSubmitted(true);
    }
    if (selectedAnswer && isSubmitted) {
      setReviews((curr) => {
        const currentReviews = cloneDeep(curr);
        const firstReview = currentReviews.shift() as IReviewReviewing;
        firstReview.attemptCount = (firstReview.attemptCount ?? 0) + 1;
        if (firstReview.id === selectedAnswer) {
          setPassedCards((currPassed) =>
            currPassed.concat({
              id: firstReview.id,
              attemptCount: firstReview.attemptCount,
            })
          );
        } else {
          currentReviews.push(firstReview);
        }

        return currentReviews;
      });
      setSelectedAnswer(undefined);
      setAnswerText('');
      setIsSubmitted(false);
    }
  }, [selectedAnswer, isSubmitted]);

  const quizType = useMemo(() => {
    if (reviews.length > 0) {
      const { audioUrl, fields } = reviews[0];
      // The listening question plays the card's audio, so a card without audio
      // never gets it. The blank goes where the word is in the example, so an
      // example without the word never gets that one.
      const hasBlank = hasMark(withMarks(fields.example.sentence, fields.word));
      const types = QUESTION_TYPES.filter(
        (type) =>
          (type !== 'freeinput' || audioUrl) &&
          (type !== 'fillblank' || hasBlank)
      );
      return sample(types) as string;
    }
  }, [reviews]);

  // The right card goes in among the random ones at a random place, once a
  // question. Always last, it gave the answer away. No wrong answer shares a
  // word or a meaning with the question or with another button.
  const options = useMemo(
    () =>
      reviews.length > 0
        ? shuffle(
            uniqBy(
              [...answerChoices(reviews[0], randomCards || []), reviews[0]],
              'id'
            )
          )
        : [],
    [randomCards, reviews]
  );

  const storeLearnings = useCallback(async () => {
    try {
      await updateLearnings({
        passedCards: passedCards
          .filter((card) => card.attemptCount === 1)
          .map((card) => card.id),
        failedCards: passedCards
          .filter((card) => card.attemptCount > 1)
          .map((card) => card.id)
          .concat(
            // Words not asked yet, when the timer ends the review, stay as
            // they were: they come back in the next review.
            reviews
              .filter((card) => card.attemptCount > 0)
              .map((card) => card.id)
          ),
      });

      // Without it, Next's client cache can show home from before the save.
      router.refresh();
      router.push('/');
    } catch (e: any) {
      toast(e.message, { type: 'error' });
    }
  }, [passedCards, reviews, router, updateLearnings]);

  useEffect(() => {
    if (isSubmitted) {
      submitBtnRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isSubmitted]);

  useEffect(() => {
    loadReviews();
    loadRandomCards();
  }, [loadReviews, loadRandomCards]);

  // The hook's list changes once per fetch; seed the working queue from it.
  useEffect(() => {
    setReviews(reviewCards.map((card) => ({ ...card, attemptCount: 0 })));
  }, [reviewCards]);

  useEffect(() => {
    if (reviews && reviews.length > 0) {
      loadRandomCards();
    }
  }, [reviews, loadRandomCards]);

  useEffect(() => {
    if (
      (reviews.length === 0 && passedCards.length > 0) ||
      reviews.some((r) => r.attemptCount > 3)
    ) {
      storeLearnings();
    }
  }, [storeLearnings, passedCards.length, reviews]);

  useEffect(() => {
    const timer = setTimeout(
      () => {
        // storeLearnings navigates home itself once the save has finished.
        if (passedCards.length > 0) {
          storeLearnings();
        } else {
          router.push('/');
        }
      },
      1000 * 60 * 10
    );

    return () => clearTimeout(timer);
  }, [passedCards, storeLearnings, router]);

  const result: Result | undefined =
    isSubmitted && reviews[0]
      ? reviews[0].id === selectedAnswer
        ? 'right'
        : 'wrong'
      : undefined;
  const total = passedCards.length + reviews.length;
  const hitShowing = result === 'right';
  const hpLeftNow = hpLeft(total, passedCards.length, hitShowing);
  const battle = foe && total > 0 ? foe : null;

  return (
    <>
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-8 max-lg:py-5">
        {battleLoading ? (
          <BattleSlot />
        ) : battle ? (
          <BattleRow
            foe={battle}
            partner={partner}
            total={total}
            left={hpLeftNow}
            moment={battleMoment(hpLeftNow, hitShowing, result === 'wrong')}
            label="Tiến độ ôn tập"
          />
        ) : (
          total > 0 && (
            <ReviewProgress done={passedCards.length} total={total} />
          )
        )}
        {reviews && reviews.length > 0 && (
          <>
            <Question card={reviews[0]} quizType={quizType ?? ''} />
            {quizType && ['translate', 'fillblank'].includes(quizType) && (
              <SelectAnswer
                value={selectedAnswer}
                options={options}
                quizType={quizType ?? ''}
                onSelected={selectAnswerHandler}
                result={result}
                disabled={isSubmitted}
              />
            )}
            {quizType === 'freeinput' && (
              <GameInput
                value={answerText}
                placeholder="Gõ lại từ bạn đã nghe được"
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  // Checked as the learn page checks: capitals don't count.
                  selectAnswerHandler(
                    isSameAnswer(e.target.value, reviews[0].fields.word)
                      ? reviews[0].id
                      : '_'
                  );
                  setAnswerText(e.target.value);
                }}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') {
                    checkAnswerHandler();
                  }
                }}
                readOnly={isSubmitted}
                autoFocus
              />
            )}
            {quizType === 'fillinput' && (
              <FillBlankInput
                value={answerText ?? ''}
                numOfChars={reviews[0].fields.word.length}
                onChange={(val) => {
                  selectAnswerHandler(
                    isSameAnswer(val.join(''), reviews[0].fields.word)
                      ? reviews[0].id
                      : '_'
                  );
                  setAnswerText(val.join(''));
                }}
                onSubmit={checkAnswerHandler}
                readOnly={isSubmitted}
              />
            )}
          </>
        )}
        {result && (
          <div className="flex flex-col gap-3">
            <ResultBanner
              {...reviewResult(result === 'right', reviews.length - 1)}
            />
            <Answer card={reviews[0]} />
          </div>
        )}
        <LearnButton
          ref={submitBtnRef}
          className="w-full max-w-xs"
          disabled={isEmpty(selectedAnswer)}
          onClick={checkAnswerHandler}
        >
          {!isSubmitted
            ? 'KIỂM TRA'
            : battle && hpLeftNow === 0
              ? 'NÉM BÓNG →'
              : 'TIẾP TỤC'}
        </LearnButton>
      </div>
    </>
  );
};

export default Review;
