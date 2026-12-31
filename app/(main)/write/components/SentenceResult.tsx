import { ReactNode, useEffect, useRef } from 'react';
import ResultBanner from '@/app/components/ResultBanner';
import { markSentence } from '@/lib/markSentence';
import { sentenceResult } from '@/lib/resultText';
import { Card, SentenceCheck } from '@/types/api';

interface IProps {
  check: SentenceCheck;
  card: Card;
}

const Line = ({ label, children }: { label: string; children: ReactNode }) => (
  <p>
    <span className="text-muted">{label}</span>{' '}
    <span className="font-semibold" lang="en">
      {children}
    </span>
  </p>
);

// What the AI found in the sentence. Its text is only ever text: never HTML.
const SentenceResult = ({ check, card }: IProps) => {
  const { result, corrected, mistakes = [], natural } = check;
  const box = useRef<HTMLDivElement>(null);
  // The button that was pressed is gone, so the answer takes the focus.
  useEffect(() => box.current?.focus(), []);

  return (
    <div
      ref={box}
      tabIndex={-1}
      className="flex flex-col gap-3 outline-none [overflow-wrap:anywhere]"
    >
      <ResultBanner {...sentenceResult(check, card)} />
      <div className="flex flex-col gap-4 rounded-card bg-white p-5 shadow-card">
        {corrected && (
          <Line
            label={
              result === 'other_meaning' ? 'Ví dụ đúng nghĩa:' : 'Câu đúng:'
            }
          >
            {corrected}
          </Line>
        )}
        {mistakes.length > 0 && (
          <ul className="flex flex-col gap-3">
            {mistakes.map(({ wrong, right, why_vi }, i) => (
              <li key={i} className="border-l-4 border-line pl-3">
                <p lang="en">
                  <del className="text-incorrect">{wrong}</del>
                  {/* Empty when the words only have to go. */}
                  {right && (
                    <>
                      {' → '}
                      <ins className="font-bold text-correct no-underline">
                        {right}
                      </ins>
                    </>
                  )}
                </p>
                <p className="text-muted">{why_vi}</p>
              </li>
            ))}
          </ul>
        )}
        {natural && <Line label="Tự nhiên hơn:">{natural}</Line>}
        <Line label="Ví dụ trên thẻ:">
          {markSentence(card.fields.example.sentence, (word) => (
            <b>{word}</b>
          ))}
        </Line>
      </div>
    </div>
  );
};

export default SentenceResult;
