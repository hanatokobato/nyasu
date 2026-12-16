'use client';

import { useCards } from '@/hooks/cards/useCards';
import { useWordSuggestions } from '@/hooks/cards/useWordSuggestions';
import { useDecks } from '@/hooks/decks/useDecks';
import { CardFill } from '@/types/api';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import DraftCard, {
  Draft,
  DraftBoxes,
  REQUIRED,
  boxId,
  draftOf,
  isEmpty,
  withBox,
} from './components/DraftCard';

// The API skips at most 200 words a press, so past twenty presses only the
// newest 200 shown are sent.
const MAX_EXCLUDE = 200;
const NO_NEW_WORDS = 'Không còn từ mới, bạn thử yêu cầu khác nhé.';

// The page's outlined buttons, as Điền bằng AI on Thêm thẻ. aria-disabled, not
// disabled: a disabled button loses the focus.
const OUTLINED =
  'rounded-lg border border-correct px-4 py-1.5 text-sm font-semibold text-correct transition ease-in duration-200 hover:bg-tint-green focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 aria-disabled:opacity-50 aria-disabled:hover:bg-transparent';

const SuggestWords = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deckId = searchParams.get('deck_id') ?? '';
  const { deck, loadDeck } = useDecks();
  const { loading, suggest } = useWordSuggestions();
  const { createCard } = useCards();
  const [hint, setHint] = useState('');
  // Every word shown on the page, drafted and dropped ones too.
  const [shown, setShown] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<CardFill[]>([]);
  const [ticked, setTicked] = useState<string[]>([]);
  const [noNewWords, setNoNewWords] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  // Once Lưu tất cả is pressed, empty required boxes show their error.
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const nextId = useRef(0);
  const saved = useRef(0);

  useEffect(() => {
    if (deckId) loadDeck(deckId);
  }, [deckId, loadDeck]);

  // Nothing is stored before Lưu tất cả, so leaving with drafts asks first.
  const hasDrafts = drafts.length > 0;
  useEffect(() => {
    if (!hasDrafts) return;
    const askFirst = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', askFirst);
    return () => window.removeEventListener('beforeunload', askFirst);
  }, [hasDrafts]);

  // Each press skips every word shown so far. A word the API sends again
  // (possible past 200) isn't listed twice.
  const ask = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      if (loading) return;
      setNoNewWords(false);
      const found = await suggest(deckId, hint, shown.slice(-MAX_EXCLUDE));
      if (!found) return;
      const known = new Set(shown.map((word) => word.toLowerCase()));
      const fresh = found.filter((s) => !known.has(s.word.toLowerCase()));
      if (fresh.length === 0) setNoNewWords(true);
      setShown((current) => [...current, ...fresh.map((s) => s.word)]);
      setSuggestions((current) => [...current, ...fresh]);
    },
    [deckId, hint, loading, shown, suggest]
  );

  const toggle = useCallback((word: string) => {
    setTicked((current) =>
      current.includes(word)
        ? current.filter((w) => w !== word)
        : [...current, word]
    );
  }, []);

  // Ticked words leave the list as drafts, in the list's order.
  const makeDrafts = useCallback(() => {
    if (ticked.length === 0 || saving) return;
    const made = suggestions
      .filter((s) => ticked.includes(s.word))
      .map((s) => draftOf(nextId.current++, s));
    setDrafts((current) => [...current, ...made]);
    setSuggestions((current) =>
      current.filter((s) => !ticked.includes(s.word))
    );
    setTicked([]);
  }, [saving, suggestions, ticked]);

  const editBox = useCallback(
    (id: number, name: keyof DraftBoxes, value: string) =>
      setDrafts((current) =>
        current.map((d) => (d.id === id ? withBox(d, name, value) : d))
      ),
    []
  );

  const editFace = useCallback(
    (id: number, face: keyof Draft['content'], value: string) =>
      setDrafts((current) =>
        current.map((d) =>
          d.id === id ? { ...d, content: { ...d.content, [face]: value } } : d
        )
      ),
    []
  );

  const drop = useCallback(
    (id: number) => setDrafts((current) => current.filter((d) => d.id !== id)),
    []
  );

  // Checks every draft's required boxes first, as Lưu does on Thêm thẻ: one
  // empty box and nothing is sent. Then saves one draft at a time. A saved
  // draft leaves, so pressing again can't save it twice; a failed one stays
  // with its line.
  const saveAll = useCallback(async () => {
    if (saving) return;
    setChecked(true);
    const empty = drafts.flatMap((d) =>
      REQUIRED.filter((name) => isEmpty(d, name)).map((name) => boxId(d, name))
    );
    if (empty.length > 0) {
      document.getElementById(empty[0])?.focus();
      return;
    }
    setSaving(true);
    let failed = 0;
    for (const draft of drafts) {
      const { word, translate, spelling, example, example_translate } =
        draft.boxes;
      try {
        await createCard({
          deckId,
          content: draft.content,
          fields: {
            word,
            translate,
            spelling,
            example: { sentence: example, translate: example_translate },
          },
        });
        saved.current += 1;
        setDrafts((current) => current.filter((d) => d.id !== draft.id));
      } catch {
        failed += 1;
        setDrafts((current) =>
          current.map((d) => (d.id === draft.id ? { ...d, failed: true } : d))
        );
      }
    }
    setSaving(false);
    if (failed > 0) return;
    toast(`Đã lưu ${saved.current} thẻ.`, { type: 'success' });
    router.push(`/settings/cards?deck_id=${deckId}`);
  }, [createCard, deckId, drafts, router, saving]);

  const makeBlocked = ticked.length === 0 || saving;

  return (
    <section className="bg-page">
      <div className="container max-w-2xl mx-auto overflow-hidden rounded-card bg-white shadow-card md:w-3/4">
        <div className="p-4 bg-page">
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-muted">Gợi ý từ bằng AI</h1>
            <Link href={`/settings/cards?deck_id=${deckId}`}>
              <span className="text-xs font-bold inline-block py-1 px-2 uppercase rounded-full text-action-dark bg-tint-orange">
                {deck?.name}
              </span>
            </Link>
          </div>
        </div>
        <div className="bg-white">
          <form className="p-4" onSubmit={ask}>
            <label htmlFor="hint" className="block text-sm text-muted">
              Yêu cầu thêm (không bắt buộc)
            </label>
            <input
              id="hint"
              type="text"
              maxLength={100}
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="IELTS 6, du lịch"
              className="block mt-2 w-full rounded-field border-2 border-line bg-white px-5 py-2.5 text-navy placeholder-muted focus:border-navy focus:outline-none focus:ring focus:ring-navy/20"
            />
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="submit"
                aria-disabled={loading}
                className={`${OUTLINED} ${loading ? 'cursor-wait' : ''}`}
              >
                {loading
                  ? 'Đang gợi ý…'
                  : shown.length > 0
                    ? 'Gợi ý thêm'
                    : 'Gợi ý'}
              </button>
              <p role="status" className="text-sm text-muted">
                {noNewWords && NO_NEW_WORDS}
              </p>
            </div>
          </form>
          {suggestions.length > 0 && (
            <>
              <ul className="px-4 divide-y divide-line">
                {suggestions.map((s) => (
                  <li key={s.word}>
                    <label className="flex items-center gap-3 py-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ticked.includes(s.word)}
                        onChange={() => toggle(s.word)}
                        className="h-4 w-4 shrink-0 accent-navy"
                      />
                      <span>
                        <span className="font-semibold text-navy">
                          {s.word}
                        </span>{' '}
                        <span className="text-muted">{s.translate}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className="p-4">
                <button
                  type="button"
                  aria-disabled={makeBlocked}
                  onClick={makeDrafts}
                  className={`${OUTLINED} aria-disabled:cursor-not-allowed`}
                >
                  Tạo thẻ nháp
                </button>
              </div>
            </>
          )}
        </div>
        {hasDrafts && (
          <>
            {/* Locked while saving: an edit made then could be lost. */}
            <fieldset disabled={saving} className="min-w-0">
              {drafts.map((d) => (
                <DraftCard
                  key={d.id}
                  draft={d}
                  showErrors={checked}
                  onBox={editBox}
                  onFace={editFace}
                  onDrop={drop}
                />
              ))}
            </fieldset>
            <div className="bg-white">
              <hr />
              <div className="w-full p-4 ml-auto md:w-1/3">
                <button
                  type="button"
                  aria-disabled={saving}
                  onClick={saveAll}
                  className={`py-2 px-4 rounded-button bg-action-dark font-bold text-white hover:shadow-action focus:ring-navy focus:ring-offset-white w-full transition ease-in duration-200 text-center text-base shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 aria-disabled:opacity-50 aria-disabled:hover:shadow-md ${
                    saving ? 'cursor-wait' : ''
                  }`}
                >
                  {saving ? 'Đang lưu…' : 'Lưu tất cả'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default SuggestWords;
