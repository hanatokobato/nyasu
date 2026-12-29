import { cloneDeep, isEmpty, sample, shuffle, sumBy, uniqBy } from 'lodash';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  ChangeEvent,
  ReactNode,
  useRef,
} from 'react';
import Question from './Question';
import SelectAnswer from './SelectAnswer';
import LearnButton from '@/app/components/buttons/Button';
import Answer from '../../cards/components/Answer';
import ResultBanner from '@/app/components/ResultBanner';
import { Result, reviewResult } from '@/lib/resultText';
import ReviewProgress from './ReviewProgress';
import BattleRow, { BattleSlot } from './BattleRow';
import { battleMoment, hpLeft, RoundBattle } from '@/lib/battle';
import { toast, ToastContainer } from 'react-toastify';
import GameInput from '@/app/components/inputs/TextInput';
import FillBlankInput from '@/app/components/inputs/FillBlankInput';
import { Card as ICard } from '@/types/api';
import { answerChoices } from '@/lib/sameWord';
import { isSameAnswer } from '@/lib/sameAnswer';
import { hasMark, withMarks } from '@/lib/markSentence';

// How one word went.
export interface QuizResult {
  id: string;
  firstTry: boolean;
  right: boolean;
}

interface IProps {
  // A new array starts a new round.
  cards: ICard[];
  // For the wrong answers, mixed again for each question.
  choices: ICard[];
  // Left out: the plain progress bar.
  battle?: RoundBattle;
  // The button Giải thích bằng AI under each answer.
  explain?: boolean;
  // One more line under a right result.
  rightNote?: (card: ICard) => ReactNode;
  onQuestion?: () => void;
  // At KIỂM TRA, when the answer is right.
  onRight?: (result: QuizResult) => void;
  // The words asked. None when the time runs out with no word right.
  onEnd: (results: QuizResult[]) => Promise<void>;
}

interface IPassedCard {
  id: string;
  attemptCount: number;
}

interface IReviewReviewing extends ICard {
  attemptCount: number;
}

// Each question shows one of these, picked at random.
const QUESTION_TYPES = ['translate', 'fillblank', 'freeinput', 'fillinput'];

// The questions of a review: each word comes until its answer is right.
const QuizRound = ({
  cards,
  choices,
  battle: roundBattle,
  explain,
  rightNote,
  onQuestion,
  onRight,
  onEnd,
}: IProps) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string>();
  const [answerText, setAnswerText] = useState<string>();
  const [passedCards, setPassedCards] = useState<IPassedCard[]>([]);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const submitBtnRef = useRef<HTMLButtonElement>(null);
  const battleRef = useRef<HTMLDivElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);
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
      const { id, attemptCount } = reviews[0];
      if (selectedAnswer === id) {
        onRight?.({ id, firstTry: attemptCount === 0, right: true });
      }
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
  }, [selectedAnswer, isSubmitted, reviews, onRight]);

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
              [...answerChoices(reviews[0], shuffle(choices)), reviews[0]],
              'id'
            )
          )
        : [],
    [choices, reviews]
  );

  const endRound = useCallback(
    async (results: QuizResult[]) => {
      try {
        await onEnd(results);
      } catch (e: any) {
        toast(e.message, { type: 'error' });
      }
    },
    [onEnd]
  );

  const results = useMemo<QuizResult[]>(
    () => [
      ...passedCards.map(({ id, attemptCount }) => ({
        id,
        firstTry: attemptCount === 1,
        right: true,
      })),
      // Words not asked yet, when the timer ends the review, stay as they
      // were: they come back in the next review.
      ...reviews
        .filter((card) => card.attemptCount > 0)
        .map(({ id }) => ({ id, firstTry: false, right: false })),
    ],
    [passedCards, reviews]
  );

  useEffect(() => {
    if (isSubmitted) {
      submitBtnRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isSubmitted]);

  useEffect(() => {
    setReviews(cards.map((card) => ({ ...card, attemptCount: 0 })));
    setPassedCards([]);
    setSelectedAnswer(undefined);
    setAnswerText('');
    setIsSubmitted(false);
  }, [cards]);

  useEffect(() => {
    if (reviews.length > 0) onQuestion?.();
  }, [reviews, onQuestion]);

  useEffect(() => {
    if (
      (reviews.length === 0 && passedCards.length > 0) ||
      reviews.some((r) => r.attemptCount > 3)
    ) {
      endRound(results);
    }
  }, [endRound, results, passedCards.length, reviews]);

  useEffect(() => {
    const timer = setTimeout(
      () => endRound(passedCards.length > 0 ? results : []),
      1000 * 60 * 10
    );

    return () => clearTimeout(timer);
  }, [passedCards.length, results, endRound]);

  const result: Result | undefined =
    isSubmitted && reviews[0]
      ? reviews[0].id === selectedAnswer
        ? 'right'
        : 'wrong'
      : undefined;
  const total = passedCards.length + reviews.length;
  const hitShowing = result === 'right';
  const hpLeftNow = hpLeft(total, passedCards.length, hitShowing);
  const battle = roundBattle?.foe && total > 0 ? roundBattle.foe : null;
  // Another one for each question, also when the same word comes again: an
  // answer box takes the cursor only when it is new.
  const asked = sumBy([...passedCards, ...reviews], 'attemptCount');
  const questionKey = `${reviews[0]?.id}-${asked}`;

  // The page stays where the last question left it. On a small screen the held
  // battle row can then cover the start of this one.
  useEffect(() => {
    const row = battleRef.current?.getBoundingClientRect();
    const question = questionRef.current?.getBoundingClientRect();
    if (row && question && question.top < row.bottom) {
      window.scrollBy(0, question.top - row.bottom);
    }
  }, [questionKey]);

  return (
    <>
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      {/* The scroll margin keeps what gets the focus out from behind the held
          battle row. */}
      <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-8 max-lg:py-5 [&_:is(button,input)]:scroll-mt-24">
        {roundBattle?.loading ? (
          <BattleSlot />
        ) : battle ? (
          // Held at the top: after an answer the page scrolls down to its button.
          // Not on a phone turned sideways, which is too low for it. The padding
          // covers what passes behind the second line of a long battle text.
          <div
            ref={battleRef}
            className="top-0 z-10 -mx-4 -mb-4 bg-page px-4 pb-4 [@media(min-height:450px)]:sticky"
          >
            <BattleRow
              foe={battle}
              partner={roundBattle?.partner}
              total={total}
              left={hpLeftNow}
              moment={battleMoment(hpLeftNow, hitShowing, result === 'wrong')}
              label="Tiến độ ôn tập"
            />
          </div>
        ) : (
          total > 0 && (
            <ReviewProgress done={passedCards.length} total={total} />
          )
        )}
        {reviews && reviews.length > 0 && (
          <>
            <Question
              ref={questionRef}
              card={reviews[0]}
              quizType={quizType ?? ''}
            />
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
                key={questionKey}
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
                key={questionKey}
                word={reviews[0].fields.word}
                onChange={(typed) =>
                  selectAnswerHandler(
                    isSameAnswer(typed, reviews[0].fields.word)
                      ? reviews[0].id
                      : '_'
                  )
                }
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
              extra={result === 'right' && rightNote?.(reviews[0])}
            />
            <Answer card={reviews[0]} explain={explain} />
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

export default QuizRound;
