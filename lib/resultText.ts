import { Card, SentenceCheck } from '@/types/api';

export type Result = 'right' | 'wrong';

export interface ResultText {
  result: Result;
  title: string;
  note?: string;
}

export const reviewResult = (
  isRight: boolean,
  remainingAfter: number
): ResultText =>
  isRight
    ? {
        result: 'right',
        title: 'Chính xác!',
        note: remainingAfter > 0 ? `Còn ${remainingAfter} từ nữa` : undefined,
      }
    : {
        result: 'wrong',
        title: 'Chưa đúng',
        note: 'Bạn sẽ gặp lại từ này ở cuối lượt.',
      };

export const learningResult = (isRight: boolean): ResultText =>
  isRight
    ? { result: 'right', title: 'Chính xác!' }
    : {
        result: 'wrong',
        title: 'Chưa đúng',
        note: 'Bạn sẽ gặp lại từ này ở cuối bài.',
      };

// What the AI found in a sentence the learner wrote with the card's word.
export const sentenceResult = (
  { result }: SentenceCheck,
  { fields: { word, translate } }: Card
): ResultText => {
  switch (result) {
    case 'right':
      return { result: 'right', title: 'Chính xác!' };
    case 'mistakes':
      return { result: 'wrong', title: 'Gần đúng rồi!' };
    case 'other_meaning':
      return {
        result: 'wrong',
        title: 'Chưa đúng nghĩa',
        note: `Ở thẻ này, “${word}” nghĩa là ${translate}.`,
      };
    case 'word_missing':
      return {
        result: 'wrong',
        title: `Câu của bạn chưa có từ “${word}”.`,
      };
    case 'not_english':
      return { result: 'wrong', title: 'Bạn viết câu bằng tiếng Anh nhé.' };
  }
};
