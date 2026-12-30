'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast, ToastContainer } from 'react-toastify';
import MDEditor, {
  ICommand,
  TextState,
  TextAreaTextApi,
  commands,
} from '@uiw/react-md-editor';
import '@uiw/react-md-editor/dist/markdown-editor.css';
import '@uiw/react-markdown-preview/dist/markdown.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CardFill,
  Card as ICard,
  PostApiV1CardsRequestContent,
  WordSuggestion,
} from '@/types/api';
import { ICardParams, useCards } from '@/hooks/cards/useCards';
import { FILL_FAILED, useCardFill } from '@/hooks/cards/useCardFill';
import { useSameWord } from '@/hooks/cards/useSameWord';
import { useDecks } from '@/hooks/decks/useDecks';
import { backOf, frontOf } from '@/lib/cardFaces';
import { normalWord, sameWordLine } from '@/lib/sameWord';
import { sanitizePlugins } from '@/lib/markdown';
import MerriamWebsterLogo from '@/app/components/MerriamWebsterLogo';
import SoundButton from '@/app/components/buttons/SoundButton';
import OtherMeanings from './OtherMeanings';
import WordSuggestionLine from './WordSuggestionLine';

// The API's limit for the AI fill and for "Đã có".
const MAX_WORD = 60;
// The API's limit for the meaning sent with an AI fill.
const MAX_MEANING = 200;

interface IProps {
  card?: ICard;
  deckId?: string;
}

interface IFormInputs {
  word: string;
  translate: string;
  spelling: string;
  example: string;
  example_translate: string;
}

// The boxes the AI can fill, with where each one's text comes from.
const FILLED_BY_AI: [keyof IFormInputs, (fields: CardFill) => string][] = [
  ['translate', (fields) => fields.translate],
  ['spelling', (fields) => fields.spelling],
  ['example', (fields) => fields.example.sentence],
  ['example_translate', (fields) => fields.example.translate],
];

const CardForm: React.FC<IProps> = ({ card, deckId }) => {
  const {
    handleSubmit,
    register,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<IFormInputs>({
    defaultValues: {
      word: card?.fields.word,
      translate: card?.fields.translate,
      spelling: card?.fields.spelling,
      example: card?.fields.example.sentence,
      example_translate: card?.fields.example.translate,
    },
  });
  const [content, setContent] = useState<PostApiV1CardsRequestContent>(
    card?.content ?? { front: '' }
  );
  const imageAttachmentRef = useRef<HTMLInputElement>(null);
  const audioAttachmentRef = useRef<HTMLInputElement>(null);
  const [audio, setAudio] = useState<HTMLAudioElement | undefined>(
    card?.audioUrl ? new Audio(card?.audioUrl) : undefined
  );
  // The chosen file's preview. The file replaces the saved audio on save, so
  // the sound button plays it and the saved audio's logo goes.
  const [previewUrl, setPreviewUrl] = useState<string>();
  const router = useRouter();
  const { uploadAttachment, createCard, updateCard } = useCards();
  const { loading: filling, fill } = useCardFill();
  const { deck, loadDeck } = useDecks();
  // What the AI said about the typed word.
  const [checked, setChecked] = useState<{
    typed: string;
    suggestion?: WordSuggestion;
  }>();
  // The word's meanings as the AI gave them with the fill, the filled one
  // first, the one the card is about now, and whether the admin chose it.
  // Choosing keeps the list, so the admin can go back.
  const [meanings, setMeanings] = useState<{
    word: string;
    all: string[];
    current: string;
    chosen: boolean;
  }>();
  // What the AI last wrote, and for which word: at first, a saved card's own.
  // A box that still holds it is the AI's to write again; any other text is
  // the admin's.
  const aiTexts = useRef<Partial<IFormInputs>>({});
  const aiWord = useRef<string | undefined>(card?.fields.word);
  const fillButtonRef = useRef<HTMLButtonElement>(null);
  const saving = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const word = watch('word') ?? '';
  const fillBlocked = filling || word.trim() === '';
  const suggestion =
    checked?.typed === word.trim() ? checked.suggestion : undefined;
  // A sentence of the admin's own decides the meaning, so there is no choice.
  // Nor is there next to a remark that the word itself is wrong.
  const example = (watch('example') ?? '').trim();
  const ownSentence = example !== '' && example !== aiTexts.current.example;
  const rightWord = !suggestion || suggestion.reason === 'other_form';
  const choice =
    meanings?.word === word.trim() && rightWord && !ownSentence
      ? meanings
      : undefined;
  const otherMeanings =
    choice?.all.filter((meaning) => meaning !== choice.current) ?? [];
  // The other cards with this word: this deck's first, then the other decks'.
  const sameWord = sameWordLine(useSameWord(word), deckId, card?.id);

  const onChooseImageAttachment = useCallback(
    async (state: TextState, api: TextAreaTextApi) => {
      try {
        if (imageAttachmentRef.current?.files?.length) {
          const formData = new FormData();
          formData.append('file', imageAttachmentRef.current.files[0]);
          const { name, path: fileUrl } = await uploadAttachment(
            imageAttachmentRef.current.files[0]
          );
          imageAttachmentRef.current.value = '';

          // Replaces the current selection with the image
          const imageTemplate = fileUrl;
          api.replaceSelection(`![${name}](${imageTemplate})`);
        }
      } catch (e: any) {
        toast(e.message, { type: 'error' });
        throw e;
      }
    },
    [uploadAttachment]
  );

  const onChooseAudioAttachment = useCallback(() => {
    const file = audioAttachmentRef.current?.files?.[0];
    const url = file && URL.createObjectURL(file);
    setPreviewUrl(url);
    if (url) setAudio(new Audio(url));
  }, []);

  const attachImage: ICommand = {
    name: 'image',
    keyCommand: 'image',
    shortcuts: 'ctrlcmd+i',
    buttonProps: { 'aria-label': 'Add image', title: 'Add image' },
    icon: (
      <svg width="12" height="12" viewBox="0 0 20 20">
        <path
          fill="currentColor"
          d="M15 9c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4-7H1c-.55 0-1 .45-1 1v14c0 .55.45 1 1 1h18c.55 0 1-.45 1-1V3c0-.55-.45-1-1-1zm-1 13l-6-5-2 2-4-5-4 8V4h16v11z"
        />
      </svg>
    ),
    execute: (state: TextState, api: TextAreaTextApi) => {
      const selectImageHandler = (e: any) => {
        e.target.setAttribute('onSelectImage', 'true');
        onChooseImageAttachment(state, api);
      };
      if (
        imageAttachmentRef.current?.getAttribute('onSelectImage') !== 'true'
      ) {
        imageAttachmentRef.current?.addEventListener(
          'change',
          selectImageHandler
        );
      }
      imageAttachmentRef.current?.click();
    },
  };

  const playAudio = useCallback(
    (e: any) => {
      e.preventDefault();

      setAudio(new Audio(previewUrl ?? card?.audioUrl));
    },
    [previewUrl, card?.audioUrl]
  );

  const submitHandler = useCallback(
    async (data: any) => {
      // A ref, not the state: two quick presses can come before a render.
      if (saving.current) return;
      saving.current = true;
      setIsSaving(true);
      const params: ICardParams = {
        deckId,
        content,
        fields: {
          word: data.word.trim(),
          translate: data.translate,
          spelling: data.spelling,
          example: {
            sentence: data.example,
            translate: data.example_translate,
          },
        },
      };
      if (audioAttachmentRef.current?.files?.length)
        params.file = audioAttachmentRef.current.files[0];
      try {
        card?.id ? await updateCard(card.id, params) : await createCard(params);
      } catch (e) {
        saving.current = false;
        setIsSaving(false);
        throw e;
      }
      // Still locked: the form stays on screen until the deck's page is ready.
      toast('Card saved!', { type: 'success' });
      router.push(`/settings/cards?deck_id=${deckId}`);
    },
    [card?.id, createCard, updateCard, content, deckId, router]
  );

  // Writes the AI's text into the empty boxes and those that still hold its
  // last text. Without fields, it only empties the latter.
  const writeAiBoxes = useCallback(
    (fields?: CardFill) => {
      const open = FILLED_BY_AI.filter(([name]) => {
        const text = (getValues(name) ?? '').trim();
        return text === '' ? !!fields : text === aiTexts.current[name];
      });
      open.forEach(([name, textOf]) => {
        const text = fields ? textOf(fields) : '';
        aiTexts.current[name] = text;
        setValue(name, text, { shouldDirty: true, shouldValidate: !!fields });
      });
      // The watch below acts on typing only, so the faces these boxes feed are
      // rebuilt here, the same way typing rebuilds them.
      const written = open.map(([name]) => name);
      const values = getValues();
      if (written.includes('example'))
        setContent((cur) => ({ ...cur, front: frontOf(values) }));
      if (written.includes('translate') || written.includes('spelling'))
        setContent((cur) => ({ ...cur, back: backOf(values) }));
    },
    [getValues, setValue]
  );

  // `meaning` is the one the suggestion line showed for the word, or with
  // `chosen`, the one the admin chose among the word's meanings.
  const fillWithAi = useCallback(
    async (meaning?: string, chosen = false) => {
      const typed = getValues('word').trim();
      // A choice keeps the remark about the word, as it keeps the list.
      if (!chosen) setChecked(undefined);
      // The old word's text goes first, so a failed call can't leave it here.
      // A saved card's stays until the new text comes.
      if (aiWord.current !== typed) {
        if (!card?.id) writeAiBoxes();
        setMeanings(undefined);
      }
      const example = (getValues('example') ?? '').trim();
      const answer = await fill(
        typed,
        example === aiTexts.current.example ? '' : example,
        deckId,
        meaning
      );
      // The admin may type while the AI writes: an answer about another word
      // than the one in the box now is dropped.
      if (!answer || getValues('word').trim() !== typed) return;
      // Only a remark came back, so the card isn't about the chosen meaning.
      if (chosen && !answer.fields) {
        toast(FILL_FAILED, { type: 'error' });
        return;
      }
      setChecked({ typed, suggestion: answer.suggestion });
      if (!answer.fields) return;
      aiWord.current = typed;
      writeAiBoxes(answer.fields);
      const filled = answer.fields.translate;
      const others = answer.other_meanings ?? [];
      setMeanings((cur) =>
        chosen && cur && meaning
          ? { ...cur, current: meaning, chosen: true }
          : {
              word: typed,
              all: [filled, ...others],
              current: filled,
              chosen,
            }
      );
    },
    [card?.id, deckId, fill, getValues, writeAiBoxes]
  );

  const takeSuggestedWord = useCallback(
    (properWord: string, meaning?: string) => {
      setValue('word', properWord, { shouldDirty: true, shouldValidate: true });
      setContent((cur) => ({ ...cur, back: backOf(getValues()) }));
      // The line goes away with its button, which would lose the focus.
      fillButtonRef.current?.focus();
      fillWithAi(meaning, choice?.chosen);
    },
    [choice?.chosen, fillWithAi, getValues, setValue]
  );

  // On a saved card, a press rewrites every box, so the text in them becomes
  // the AI's to replace. Returns the meaning to keep, if the word is the same:
  // without it, the API avoids the meanings the deck has, this card's too.
  const handOverBoxes = () => {
    const values = getValues();
    FILLED_BY_AI.forEach(([name]) => {
      aiTexts.current[name] = (values[name] ?? '').trim();
    });
    return normalWord(values.word) === normalWord(aiWord.current)
      ? aiTexts.current.translate?.slice(0, MAX_MEANING)
      : undefined;
  };

  // Pressed again after a choice, the button writes the card about it again.
  const pressFill = () => {
    const kept = card?.id ? handOverBoxes() : undefined;
    return choice?.chosen ? fillWithAi(choice.current, true) : fillWithAi(kept);
  };

  const takeMeaning = useCallback(
    (meaning: string) => {
      // Its button leaves the line, which would lose the focus.
      fillButtonRef.current?.focus();
      fillWithAi(meaning, true);
    },
    [fillWithAi]
  );

  useEffect(() => {
    if (deckId) loadDeck(deckId);
  }, [deckId, loadDeck]);

  useEffect(() => {
    if (audio) {
      audio.play();
    }
  }, [audio]);

  useEffect(() => {
    const subscription = watch((value, { name, type }) => {
      if (type === 'change') {
        switch (name) {
          case 'word':
          case 'spelling':
          case 'translate':
            setContent((cur) => ({ ...cur, back: backOf(value) }));
            break;
          case 'example':
            setContent((cur) => ({ ...cur, front: frontOf(value) }));
            break;
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  return (
    <section className="bg-page">
      <ToastContainer theme="colored" autoClose={2000} hideProgressBar />
      <form
        className="container max-w-2xl mx-auto overflow-hidden rounded-card bg-white shadow-card md:w-3/4"
        onSubmit={handleSubmit(submitHandler)}
      >
        <div className="p-4 bg-page">
          <div className="max-w-sm mx-auto md:w-full md:mx-0">
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="text-muted">Thẻ</h1>
              {deck && (
                <Link href={`/settings/cards?deck_id=${deckId}`}>
                  <span className="text-xs font-bold inline-block py-1 px-2 uppercase rounded-full text-action-dark bg-tint-orange">
                    {deck.name}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-6 bg-white">
          <div className="p-4">
            <label htmlFor="username" className="block text-sm text-muted">
              Từ
            </label>

            <input
              {...register('word', {
                // Not `required: true`, which takes spaces for a word.
                validate: { required: (value) => value.trim() !== '' },
              })}
              type="text"
              maxLength={MAX_WORD}
              placeholder="Từ"
              className={`block mt-2 w-full rounded-field border-2 bg-white px-5 py-2.5 text-navy placeholder-muted focus:outline-none focus:ring ${
                errors.word
                  ? 'border-incorrect focus:ring-incorrect/30'
                  : 'border-line focus:border-navy focus:ring-navy/20'
              }`}
            />

            {/* Stays mounted, so screen readers read the line when it changes.
                Empty, it takes no room. Each meaning keeps its deck on its
                line when they fit, and wraps inside when they don't. */}
            <div
              role="status"
              className="text-sm leading-relaxed text-muted [overflow-wrap:anywhere]"
            >
              {sameWord.length > 0 && (
                <p className="mt-2">
                  Đã có:{' '}
                  {sameWord.map((item, i) => (
                    <React.Fragment key={item.id}>
                      {i > 0 && ' · '}
                      <span className="inline-block">
                        <a
                          href={`/settings/cards/${item.id}`}
                          target="_blank"
                          rel="noopener"
                          className="rounded-sm text-navy underline decoration-muted/40 underline-offset-2 hover:decoration-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
                        >
                          {item.translate}
                        </a>
                        {` (${item.deck})`}
                      </span>
                    </React.Fragment>
                  ))}
                </p>
              )}
            </div>

            {/* aria-disabled, not disabled: a disabled button loses the focus,
                and after a failed try the admin should be able to press
                again. */}
            <button
              ref={fillButtonRef}
              type="button"
              onClick={fillBlocked ? undefined : pressFill}
              aria-disabled={fillBlocked}
              className={`mt-2 rounded-lg border border-correct px-4 py-1.5 text-sm font-semibold text-correct transition ease-in duration-200 hover:bg-tint-green focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 aria-disabled:opacity-50 aria-disabled:hover:bg-transparent ${
                filling ? 'cursor-wait' : 'aria-disabled:cursor-not-allowed'
              }`}
            >
              {filling ? 'Đang điền…' : 'Điền bằng AI'}
            </button>

            {/* Stays mounted, as the line above, so screen readers read it. */}
            <div
              role="status"
              className="text-sm leading-relaxed text-muted [overflow-wrap:anywhere]"
            >
              {suggestion && (
                <WordSuggestionLine
                  suggestion={suggestion}
                  disabled={filling}
                  onUse={takeSuggestedWord}
                />
              )}
              <OtherMeanings
                meanings={otherMeanings}
                disabled={filling}
                onUse={takeMeaning}
              />
            </div>

            <p className="mt-3 text-xs text-incorrect">
              {errors.word?.type === 'required' && 'This is required field.'}
            </p>

            <input
              {...register('translate', { required: true })}
              type="text"
              placeholder="Dịch nghĩa"
              className={`block mt-2 w-full rounded-field border-2 bg-white px-5 py-2.5 text-navy placeholder-muted focus:outline-none focus:ring ${
                errors.translate
                  ? 'border-incorrect focus:ring-incorrect/30'
                  : 'border-line focus:border-navy focus:ring-navy/20'
              }`}
            />

            <p className="mt-3 text-xs text-incorrect">
              {errors.translate?.type === 'required' &&
                'This is required field.'}
            </p>

            <input
              {...register('spelling', { required: true })}
              type="text"
              placeholder="Cách phát âm"
              className={`block mt-2 w-full rounded-field border-2 bg-white px-5 py-2.5 text-navy placeholder-muted focus:outline-none focus:ring ${
                errors.spelling
                  ? 'border-incorrect focus:ring-incorrect/30'
                  : 'border-line focus:border-navy focus:ring-navy/20'
              }`}
            />

            <p className="mt-3 text-xs text-incorrect">
              {errors.spelling?.type === 'required' &&
                'This is required field.'}
            </p>
          </div>
          <div className="p-4">
            <label className="block text-sm text-muted">Ví dụ</label>

            <input
              {...register('example', { required: true })}
              type="text"
              placeholder="Ví dụ"
              className={`block mt-2 w-full rounded-field border-2 bg-white px-5 py-2.5 text-navy placeholder-muted focus:outline-none focus:ring ${
                errors.example
                  ? 'border-incorrect focus:ring-incorrect/30'
                  : 'border-line focus:border-navy focus:ring-navy/20'
              }`}
            />

            <p className="mt-3 text-xs text-incorrect">
              {errors.example?.type === 'required' && 'This is required field.'}
            </p>

            <input
              {...register('example_translate')}
              type="text"
              placeholder="Dịch nghĩa câu"
              className={`block mt-2 w-full rounded-field border-2 bg-white px-5 py-2.5 text-navy placeholder-muted focus:outline-none focus:ring ${
                errors.example_translate
                  ? 'border-incorrect focus:ring-incorrect/30'
                  : 'border-line focus:border-navy focus:ring-navy/20'
              }`}
            />

            <p className="mt-3 text-xs text-incorrect">
              {errors.example_translate?.type === 'required' &&
                'This is required field.'}
            </p>
          </div>
          <div>
            <div className="items-center w-full p-4 space-y-4 text-muted md:inline-flex md:space-y-0">
              <div className="mx-auto w-full">Mặt trước thẻ</div>
            </div>
            <div className="items-center w-full p-4 space-y-4 text-muted md:inline-flex md:space-y-0">
              <div className="mx-auto w-full">
                <MDEditor
                  value={content?.front}
                  onChange={(val) =>
                    setContent((cur) => ({ ...cur, front: val ?? '' }))
                  }
                  previewOptions={{ rehypePlugins: sanitizePlugins }}
                  commands={[
                    ...commands
                      .getCommands()
                      .map((i) => (i.name == 'image' ? attachImage : i)),
                  ]}
                />
              </div>
            </div>
          </div>
          <div>
            <div className="items-center w-full p-4 space-y-4 text-muted md:inline-flex md:space-y-0">
              <div className="mx-auto w-full">Mặt sau thẻ</div>
            </div>
            <div className="items-center w-full p-4 space-y-4 text-muted md:inline-flex md:space-y-0">
              <div className="mx-auto w-full">
                <MDEditor
                  value={content?.back}
                  onChange={(val) =>
                    setContent((cur) => ({ ...cur, back: val ?? '' }))
                  }
                  previewOptions={{ rehypePlugins: sanitizePlugins }}
                  commands={[
                    ...commands
                      .getCommands()
                      .map((i) => (i.name == 'image' ? attachImage : i)),
                  ]}
                />
              </div>
            </div>
          </div>
          <div className="items-center w-full p-4 space-y-4 text-muted md:inline-flex md:space-y-0">
            <div className="mx-auto ml-4 w-full">
              <input
                ref={audioAttachmentRef}
                type="file"
                accept="audio/*"
                className="max-lg:max-w-full"
                onChange={onChooseAudioAttachment}
              />
              {audio && (
                // One row of its own, so the logo sits level with the button.
                <span className="inline-flex items-center gap-3">
                  <SoundButton onClick={playAudio} />
                  {!previewUrl && (
                    <MerriamWebsterLogo audioSource={card?.audioSource} />
                  )}
                </span>
              )}
            </div>
          </div>
          <hr />
          <div className="w-full px-4 pb-4 ml-auto text-muted md:w-1/3">
            <button
              type="submit"
              aria-disabled={isSaving}
              className="py-2 px-4 rounded-button bg-action-dark font-bold text-white hover:shadow-action focus:ring-navy focus:ring-offset-white w-full transition ease-in duration-200 text-center text-base shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 aria-disabled:cursor-wait aria-disabled:opacity-50"
            >
              {isSaving ? 'Đang lưu…' : 'Lưu'}
            </button>
          </div>
        </div>
        <input
          type="file"
          accept="image/*"
          ref={imageAttachmentRef}
          className="invisible max-lg:max-w-full"
        />
      </form>
    </section>
  );
};

export default CardForm;
