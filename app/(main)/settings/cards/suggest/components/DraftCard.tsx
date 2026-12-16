'use client';

import React from 'react';
import MDEditor, { commands } from '@uiw/react-md-editor';
import '@uiw/react-md-editor/dist/markdown-editor.css';
import '@uiw/react-markdown-preview/dist/markdown.css';
import { CardFill } from '@/types/api';
import { backOf, frontOf } from '@/lib/cardFaces';
import { sanitizePlugins } from '@/lib/markdown';

export interface DraftBoxes {
  word: string;
  translate: string;
  spelling: string;
  example: string;
  example_translate: string;
}

type Face = 'front' | 'back';

export interface Draft {
  id: number;
  boxes: DraftBoxes;
  content: Record<Face, string>;
  failed: boolean;
}

// The boxes Lưu requires on Thêm thẻ; Dịch nghĩa câu may stay empty.
export const REQUIRED: (keyof DraftBoxes)[] = [
  'word',
  'translate',
  'spelling',
  'example',
];

export const isEmpty = (draft: Draft, name: keyof DraftBoxes) =>
  REQUIRED.includes(name) && draft.boxes[name].trim() === '';

export const boxId = (draft: Draft, name: keyof DraftBoxes) =>
  `draft-${draft.id}-${name}`;

// A suggestion already holds the whole draft, so no AI call is needed.
export const draftOf = (id: number, suggestion: CardFill): Draft => {
  const boxes = {
    word: suggestion.word,
    translate: suggestion.translate,
    spelling: suggestion.spelling,
    example: suggestion.example.sentence,
    example_translate: suggestion.example.translate,
  };
  return {
    id,
    boxes,
    content: { front: frontOf(boxes), back: backOf(boxes) },
    failed: false,
  };
};

// As on Thêm thẻ: Từ, Dịch nghĩa and Cách phát âm rebuild the back, and Ví dụ
// rebuilds the front.
export const withBox = (
  draft: Draft,
  name: keyof DraftBoxes,
  value: string
): Draft => {
  const boxes = { ...draft.boxes, [name]: value };
  if (name === 'example_translate') return { ...draft, boxes };
  if (name === 'example')
    return {
      ...draft,
      boxes,
      content: { ...draft.content, front: frontOf(boxes) },
    };
  return {
    ...draft,
    boxes,
    content: { ...draft.content, back: backOf(boxes) },
  };
};

// No picture button: Thêm thẻ's uploads through its own command, and a picture
// can be added on the card's edit page once the card is saved.
const FACE_COMMANDS = commands
  .getCommands()
  .filter((command) => command.name !== 'image');

const NOT_SAVED = 'Chưa lưu được, bạn thử lại nhé.';

interface IProps {
  draft: Draft;
  showErrors: boolean;
  onBox: (id: number, name: keyof DraftBoxes, value: string) => void;
  onFace: (id: number, face: Face, value: string) => void;
  onDrop: (id: number) => void;
}

const DraftCard: React.FC<IProps> = ({
  draft,
  showErrors,
  onBox,
  onFace,
  onDrop,
}) => {
  const box = (name: keyof DraftBoxes, placeholder: string) => {
    const error = showErrors && isEmpty(draft, name);
    return (
      <>
        <input
          id={boxId(draft, name)}
          type="text"
          placeholder={placeholder}
          aria-label={placeholder}
          aria-invalid={error}
          value={draft.boxes[name]}
          onChange={(e) => onBox(draft.id, name, e.target.value)}
          className={`block mt-2 w-full rounded-field border-2 bg-white px-5 py-2.5 text-navy placeholder-muted focus:outline-none focus:ring ${
            error
              ? 'border-incorrect focus:ring-incorrect/30'
              : 'border-line focus:border-navy focus:ring-navy/20'
          }`}
        />
        <p className="mt-3 text-xs text-incorrect">
          {error && 'This is required field.'}
        </p>
      </>
    );
  };

  const face = (which: Face, label: string) => (
    <div>
      <div className="p-4 text-muted">{label}</div>
      <div className="p-4">
        <MDEditor
          value={draft.content[which]}
          onChange={(value) => onFace(draft.id, which, value ?? '')}
          commands={FACE_COMMANDS}
          textareaProps={{ 'aria-label': label }}
          previewOptions={{ rehypePlugins: sanitizePlugins }}
        />
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 border-t-2 border-line bg-white">
        <h2 className="text-muted break-all">{draft.boxes.word}</h2>
        {draft.failed && (
          <p role="alert" className="text-sm text-incorrect">
            {NOT_SAVED}
          </p>
        )}
        <button
          type="button"
          onClick={() => onDrop(draft.id)}
          className="ml-auto rounded-lg border border-line px-3 py-1 text-sm text-muted transition ease-in duration-200 hover:bg-page focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 disabled:opacity-50 disabled:hover:bg-transparent"
        >
          Bỏ
        </button>
      </div>
      <div className="space-y-6 bg-white">
        <div className="p-4">
          <label
            htmlFor={boxId(draft, 'word')}
            className="block text-sm text-muted"
          >
            Từ
          </label>
          {box('word', 'Từ')}
          {box('translate', 'Dịch nghĩa')}
          {box('spelling', 'Cách phát âm')}
        </div>
        <div className="p-4">
          <label
            htmlFor={boxId(draft, 'example')}
            className="block text-sm text-muted"
          >
            Ví dụ
          </label>
          {box('example', 'Ví dụ')}
          {box('example_translate', 'Dịch nghĩa câu')}
        </div>
        {face('front', 'Mặt trước thẻ')}
        {face('back', 'Mặt sau thẻ')}
      </div>
    </div>
  );
};

// Each draft holds two live markdown editors, so a keystroke redraws only the
// draft it changes: the page passes handlers that never change and take the
// draft's id.
export default React.memo(DraftCard);
