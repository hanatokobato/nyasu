import { ChangeEvent, useCallback, useEffect, useState } from 'react';
import Card from './Card';
import { cloneDeep } from 'lodash';
import GameInput from '@/app/components/inputs/TextInput';
import FillBlankInput from '@/app/components/inputs/FillBlankInput';
import Answer from './Answer';
import ResultBanner from '@/app/components/ResultBanner';
import { learningResult } from '@/lib/resultText';
import { isSameAnswer } from '@/lib/sameAnswer';
import { playSound } from '@/lib/playSound';
import { ToastContainer, toast } from 'react-toastify';
import LearnButton from '@/app/components/buttons/Button';
import { Card as ICard } from '@/types/api';
import SoundButton from '@/app/components/buttons/SoundButton';
import MerriamWebsterLogo from '@/app/components/MerriamWebsterLogo';
import BattleRow, { BattleSlot } from '../../review/components/BattleRow';
import { battleMoment, hpLeft, RoundBattle } from '@/lib/battle';

enum QuestionType {
  FREE_INPUT = 'FREE_INPUT',
  FILL_BLANK = 'FILL_BLANK',
}

interface ICardLearning extends ICard {
  currentQuestion?: QuestionType;
  currentAnswer?: boolean;
  correctCount: number;
}

interface IProps {
  // A new array starts again.
  cards: ICard[];
  battle?: RoundBattle;
  // The button Giải thích bằng AI under each answer.
  explain?: boolean;
  // Every word, once both of its questions were right.
  onEnd: (ids: string[]) => Promise<void>;
}

// New words: the card, then typed from its sound, then letter by letter.
const LearnRound = ({ cards, battle: roundBattle, explain, onEnd }: IProps) => {
  const [passedCards, setPassedCards] = useState<ICardLearning[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string>();
  const [learningCards, setLearingCards] = useState<ICardLearning[]>([]);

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

  useEffect(() => {
    setLearingCards(cards.map((card) => ({ ...card, correctCount: 0 })));
    setPassedCards([]);
    setCurrentAnswer(undefined);
  }, [cards]);

  // Only the questions: Card and Answer play the sound themselves.
  useEffect(() => {
    const card = learningCards[0];
    if (card?.currentQuestion && card.currentAnswer === undefined) {
      playSound(card.audioUrl);
    }
  }, [learningCards]);

  useEffect(() => {
    const endRound = async () => {
      try {
        await onEnd(passedCards.map((c) => c.id));
      } catch (e: any) {
        toast(e.message, { type: 'error' });
      }
    };

    if (learningCards.length === 0 && passedCards.length > 0) {
      endRound();
    }
  }, [learningCards, passedCards, onEnd]);

  // A card passes when both of its questions were right: that result is the hit.
  const current = learningCards[0];
  const total = passedCards.length + learningCards.length;
  const hitShowing =
    current?.currentQuestion === QuestionType.FILL_BLANK &&
    current.currentAnswer === true &&
    current.correctCount >= 2;
  const hpLeftNow = hpLeft(total, passedCards.length, hitShowing);
  const battle = roundBattle?.foe && total > 0 ? roundBattle.foe : null;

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
              (roundBattle?.loading || battle) &&
              current?.currentAnswer === undefined
                ? 'pb-40 max-lg:pb-24'
                : ''
            }`}
          >
            {roundBattle?.loading ? (
              <BattleSlot />
            ) : (
              battle && (
                <div className="mb-4">
                  <BattleRow
                    foe={battle}
                    partner={roundBattle?.partner}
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
                  word={learningCards[0].fields.word}
                  onChange={setCurrentAnswer}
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
              <Answer card={learningCards[0]} explain={explain} />
            </div>
          )}
      </div>
      <div className="flex-auto w-1/4 max-lg:hidden"></div>
    </div>
  );
};

export default LearnRound;
