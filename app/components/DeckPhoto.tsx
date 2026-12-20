'use client';

import Image from 'next/image';
import { useCallback, useState } from 'react';

// Whole class names, so Tailwind keeps them: soft tints of the level colours.
const TINTS = [
  'bg-orange-50 text-orange-700',
  'bg-green-50 text-green-700',
  'bg-blue-50 text-blue-700',
  'bg-violet-50 text-violet-700',
  'bg-red-50 text-red-700',
  'bg-amber-50 text-amber-700',
];

// A name can arrive in either Unicode form. NFC keeps Đ one letter, and gives
// a name one tint whichever form it came in.
const plain = (name: string) => name.normalize('NFC').trim();

// The first letter in capitals: P for Procrastination, Đ for Đi chợ (A7).
const letterOf = (name: string) =>
  (Array.from(plain(name))[0] ?? '').toLocaleUpperCase('vi');

// One of the six tints, from the name, so a deck keeps its colour (A7).
const tintOf = (name: string) => {
  let sum = 0;
  for (const ch of plain(name).toLowerCase()) sum += ch.codePointAt(0) ?? 0;
  return TINTS[sum % TINTS.length];
};

interface IProps {
  name: string;
  photoUrl?: string | null;
  // Waiting for its picture: it pulses, unless the system asks for reduced
  // motion (A1).
  pending?: boolean;
  size: number;
  // The shape, rounded-full or rounded-field, and any spacing.
  className?: string;
}

// The deck's photo, or its letter tile when there's none or the photo fails
// to load (SPEC-deck-image.md). The deck's name sits next to either, so the
// photo has alt="" and the tile is hidden from screen readers.
const DeckPhoto = ({
  name,
  photoUrl,
  pending = false,
  size,
  className = '',
}: IProps) => {
  // The photo that failed to load: a new one is tried again.
  const [failedUrl, setFailedUrl] = useState<string>();
  // Stable, or next/image would load the photo again on every render.
  const onError = useCallback(
    () => setFailedUrl(photoUrl ?? undefined),
    [photoUrl]
  );
  const pulse = pending ? 'animate-pulse motion-reduce:animate-none' : '';
  const box = { width: size, height: size };

  if (photoUrl && photoUrl !== failedUrl)
    return (
      <Image
        src={photoUrl}
        width={size}
        height={size}
        alt=""
        style={box}
        onError={onError}
        className={`shrink-0 object-cover ${pulse} ${className}`}
      />
    );
  return (
    <div
      aria-hidden="true"
      style={{ ...box, fontSize: size * 0.45 }}
      className={`flex shrink-0 select-none items-center justify-center font-extrabold leading-none ${tintOf(
        name
      )} ${pulse} ${className}`}
    >
      {letterOf(name)}
    </div>
  );
};

export default DeckPhoto;
