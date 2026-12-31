import { KeyboardEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Button from '@/app/components/buttons/Button';
import SoundButton from '@/app/components/buttons/SoundButton';
import MerriamWebsterLogo from '@/app/components/MerriamWebsterLogo';
import { useSentenceCheck } from '@/hooks/cards/useSentenceCheck';
import { playSound } from '@/lib/playSound';
import { Card } from '@/types/api';
import SentenceResult from './SentenceResult';

interface IProps {
  card: Card;
  // The button Từ khác. Left out when there is no other word.
  onNext?: () => void;
}

const PROMPT = 'Viết một câu tiếng Anh với từ này';
const MAX_SENTENCE = 300;

// One word and the sentence written with it. Another word needs a new `key`:
// then nothing of this one stays, not even an answer still on its way.
const WriteWord = ({ card, onNext }: IProps) => {
  const { word, spelling, translate } = card.fields;
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const [sentence, setSentence] = useState('');
  const { check, loading, send, clear } = useSentenceCheck(card.id);
  const typed = sentence.trim();

  const submit = () => {
    if (typed && !loading && !check) send(typed);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter') return;
    // This Enter ends a word on a Vietnamese keyboard, not the sentence.
    // Safari says so only with the old key code 229.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    // Held down on VIẾT LẠI, Enter goes on in this box.
    if (!e.repeat) submit();
  };

  const writeAgain = () => {
    // At once, so the box takes text again before it gets the focus: a phone
    // opens no keyboard for a read-only one.
    flushSync(clear);
    boxRef.current?.focus();
  };

  return (
    <>
      <div className="rounded-card border-t-[5px] border-hero bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2
            className="min-w-0 break-words text-[26px] font-extrabold"
            lang="en"
          >
            {word}
          </h2>
          {card.audioUrl && (
            <span className="flex shrink-0 items-center gap-3">
              <SoundButton onClick={() => playSound(card.audioUrl)} />
              <MerriamWebsterLogo audioSource={card.audioSource} />
            </span>
          )}
        </div>
        <p className="text-muted" lang="en">
          {spelling}
        </p>
        <p className="mt-3 inline-block rounded-full bg-tint-orange px-3 py-1 font-semibold text-action-dark">
          {translate}
        </p>
      </div>

      <div>
        {/* No help from the phone's keyboard: it would fix the mistakes
            before the learner sees them. */}
        <textarea
          ref={boxRef}
          rows={3}
          lang="en"
          maxLength={MAX_SENTENCE}
          placeholder={PROMPT}
          aria-label={PROMPT}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          readOnly={loading || !!check}
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          onKeyDown={onKeyDown}
          className="block w-full resize-none rounded-field border-2 border-line bg-white px-4 py-3 text-lg text-navy placeholder:text-muted focus:border-navy focus:outline-none"
        />
        <p className="mt-2 text-sm text-muted">
          Câu của bạn được gửi tới AI của Google. Đừng viết thông tin riêng tư.
        </p>
      </div>

      {check && <SentenceResult check={check} card={card} />}

      <div className="flex flex-col items-center gap-3">
        {check ? (
          <Button type="button" className="w-full max-w-xs" onClick={writeAgain}>
            VIẾT LẠI
          </Button>
        ) : (
          // aria-disabled during the check: a disabled button loses the focus.
          <Button
            type="button"
            className="w-full max-w-xs"
            disabled={!typed}
            aria-disabled={loading}
            onClick={submit}
          >
            {loading ? 'ĐANG KIỂM TRA…' : 'KIỂM TRA'}
          </Button>
        )}
        {onNext && (
          <button
            type="button"
            className="min-h-[44px] px-5 font-extrabold text-action-dark hover:underline"
            onClick={onNext}
          >
            Từ khác
          </button>
        )}
      </div>
    </>
  );
};

export default WriteWord;
