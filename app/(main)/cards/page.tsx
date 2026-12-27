'use client';

import { ChangeEvent, useCallback, useEffect, useState } from 'react';
import Card from './components/Card';
import { useSearchParams } from 'next/navigation';
import { cloneDeep } from 'lodash';
import GameInput from '../../components/inputs/TextInput';
import FillBlankInput from '../../components/inputs/FillBlankInput';
import Answer from './components/Answer';
import ResultBanner from '@/app/components/ResultBanner';
import { learningResult } from '@/lib/resultText';
import { isSameAnswer } from '@/lib/sameAnswer';
import { playSound } from '@/lib/playSound';
import { useRouter } from 'next/navigation';
import { ToastContainer, toast } from 'react-toastify';
import LearnButton from '../../components/buttons/Button';
import { useCards } from '@/hooks/cards/useCards';
import { Card as ICard } from '@/types/api';
import { useLearnings } from '@/hooks/learnings/useLearnings';
import SoundButton from '@/app/components/buttons/SoundButton';
import MerriamWebsterLogo from '@/app/components/MerriamWebsterLogo';
import BattleRow, { BattleSlot } from '../review/components/BattleRow';
import { battleMoment, hpLeft } from '@/lib/battle';
import { useBattleFoe } from '@/hooks/pokedex/useBattleFoe';

enum QuestionType {
  FREE_INPUT = 'FREE_INPUT',
  FILL_BLANK = 'FILL_BLANK',
}

interface ICardLearning extends ICard {
  currentQuestion?: QuestionType;
  currentAnswer?: boolean;
  correctCount: number;
}

const Cards = () => {
  const router = useRouter();
  const { loading: battleLoading, foe, partner } = useBattleFoe('learning');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const deckId = searchParams.get('deck_id') || undefined;
  const [passedCards, setPassedCards] = useState<ICardLearning[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string>();
  const { learningCards: cards, loadLearningCards } = useCards();
  const [learningCards, setLearingCards] = useState<ICardLearning[]>([]);
  const { postLearning } = useLearnings();

  const goNextHandler = useCallback(async () => {
    const card = learningCards[0];
    if (!card) {
      return;
    }

    if (!card.currentQuestion) {
      setLearingCards((curr) => {
        const currentCards = cloneDeep(curr);
        currentCards[0].currentQuestion = QuestionType.FREE_INPUT;
        currentCards[0].currentAnswer = undefined;
        return currentCards;
      });
    } else if (
      card.currentQuestion === QuestionType.FREE_INPUT &&
      card.currentAnswer === undefined
    ) {
      setLearingCards((curr) => {
        const currentCards = cloneDeep(curr);
        currentCards[0].currentAnswer = isSameAnswer(
          currentAnswer,
          card.fields?.word
        );
        if (currentCards[0].currentAnswer) currentCards[0].correctCount += 1;
        return currentCards;
      });
    } else if (card.currentQuestion === QuestionType.FREE_INPUT) {
      // The next question starts empty: this answer isn't its answer.
      setCurrentAnswer(undefined);
      setLearingCards((curr) => {
        const currentCards = cloneDeep(curr);
        currentCards[0].currentQuestion = QuestionType.FILL_BLANK;
        currentCards[0].currentAnswer = undefined;
        return currentCards;
      });
    } else if (
      card.currentQuestion === QuestionType.FILL_BLANK &&
      card.currentAnswer === undefined
    ) {
      setLearingCards((curr) => {
        const currentCards = cloneDeep(curr);
        currentCards[0].currentAnswer = isSameAnswer(
          currentAnswer,
          card.fields?.word
        );
        if (currentCards[0].currentAnswer) currentCards[0].correctCount += 1;
        return currentCards;
      });
    } else {
      setCurrentAnswer(undefined);
      setLearingCards((curr) => {
        const currentCards = cloneDeep(curr);
        const firstCard = currentCards.shift() as ICardLearning;
        if (firstCard.correctCount >= 2) {
          setPassedCards((currPassed) => currPassed.concat(firstCard));
        } else {
          firstCard.correctCount = 0;
          firstCard.currentQuestion = undefined;
          firstCard.currentAnswer = undefined;
          currentCards.push(firstCard);
        }

        return currentCards;
      });
    }
  }, [learningCards, currentAnswer]);

  const playAudio = useCallback(() => {
    playSound(learningCards[0]?.audioUrl);
  }, [learningCards]);

  const initData = useCallback(async () => {
    setIsLoading(true);
    await loadLearningCards(deckId!);
    setIsLoading(false);
  }, [loadLearningCards, deckId]);

  // The hook's list changes once per fetch; seed the working queue from it.
  useEffect(() => {
    setLearingCards(cards.map((card) => ({ ...card, correctCount: 0 })));
  }, [cards]);

  // Only the questions: Card and Answer play the sound themselves.
  useEffect(() => {
    const card = learningCards[0];
    if (card?.currentQuestion && card.currentAnswer === undefined) {
      playSound(card.audioUrl);
    }
  }, [learningCards]);

  useEffect(() => {
    initData();
  }, [initData]);

  useEffect(() => {
    const addLearning = async () => {
      try {
        await postLearning({ deckId, cardIds: passedCards.map((c) => c.id) });

        // Without it, Next's client cache can show home from before the save.
        router.refresh();
        router.push('/');
      } catch (e: any) {
        toast(e.message, { type: 'error' });
      }
    };

    if (learningCards.length === 0 && passedCards.length > 0) {
      addLearning();
    }
  }, [learningCards, passedCards, router, deckId, postLearning]);

  // A card passes when both of its questions were right: that result is the hit.
  const current = learningCards[0];
  const total = passedCards.length + learningCards.length;
  const hitShowing =
    current?.currentQuestion === QuestionType.FILL_BLANK &&
    current.currentAnswer === true &&
    current.correctCount >= 2;
  const hpLeftNow = hpLeft(total, passedCards.length, hitShowing);
  const battle = foe && total > 0 ? foe : null;

  return (
    <div className="flex min-h-full-minus-header">
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      <div className="flex-auto w-1/4 max-lg:hidden"></div>
      <div className="flex-auto w-2/3 relative max-lg:w-full">
        <div className="flex justify-center flex-wrap mx-6 mt-2">
          {/* The button floats over the page's bottom: below a card pushed
              down by the battle row, it needs room of its own. */}
          <div
            className={`w-6/12 mt-10 max-lg:w-full ${
              (battleLoading || battle) && current?.currentAnswer === undefined
                ? 'pb-40 max-lg:pb-24'
                : ''
            }`}
          >
            {battleLoading ? (
              <BattleSlot />
            ) : (
              battle && (
                <div className="mb-4">
                  <BattleRow
                    foe={battle}
                    partner={partner}
                    total={total}
                    left={hpLeftNow}
                    moment={battleMoment(
                      hpLeftNow,
                      hitShowing,
                      current?.currentAnswer === false
                    )}
                    label="Tiến độ học từ mới"
                  />
                </div>
              )
            )}
            {learningCards.length > 0 && !learningCards[0].currentQuestion && (
              <Card card={learningCards[0]} />
            )}
            {/* The questions give only the word's sound, so it can be played
                again. */}
            {learningCards.length > 0 &&
              learningCards[0].currentQuestion &&
              learningCards[0].audioUrl && (
                <div className="mb-4 flex items-center justify-center gap-3">
                  <SoundButton onClick={playAudio} />
                  <MerriamWebsterLogo
                    audioSource={learningCards[0].audioSource}
                  />
                </div>
              )}
            {learningCards.length > 0 &&
              learningCards[0].currentQuestion === QuestionType.FREE_INPUT && (
                <GameInput
                  placeholder="Gõ lại từ bạn đã nghe được"
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setCurrentAnswer(e.target.value)
                  }
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === 'Enter') {
                      goNextHandler();
                    }
                  }}
                  autoFocus
                />
              )}
            {learningCards.length > 0 &&
              learningCards[0].currentQuestion === QuestionType.FILL_BLANK && (
                <FillBlankInput
                  numOfChars={learningCards[0].fields.word.length}
                  onChange={(val) => {
                    setCurrentAnswer(val.join(''));
                  }}
                  onSubmit={goNextHandler}
                />
              )}
          </div>
        </div>
        <div className="flex justify-center absolute w-full bottom-24 max-lg:bottom-8">
          <LearnButton className="w-60" onClick={goNextHandler}>
            {battle && hpLeftNow === 0 ? 'NÉM BÓNG →' : 'TIẾP TỤC'}
          </LearnButton>
        </div>
        {learningCards.length > 0 &&
          learningCards[0].currentAnswer !== undefined && (
            <div className="mt-20 pb-40 flex flex-col gap-3 max-lg:mt-10 max-lg:mx-auto max-lg:max-w-xl max-lg:px-4">
              <ResultBanner
                {...learningResult(learningCards[0].currentAnswer === true)}
              />
              <Answer card={learningCards[0]} />
            </div>
          )}
      </div>
      <div className="flex-auto w-1/4 max-lg:hidden"></div>
    </div>
  );
};

export default Cards;
