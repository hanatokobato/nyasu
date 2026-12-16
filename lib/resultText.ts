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
