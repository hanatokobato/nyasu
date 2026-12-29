'use client';

import { useEffect, useId, useRef, useState } from 'react';
import PokemonImage from '@/app/components/PokemonImage';
import Button from '@/app/components/buttons/Button';
import { apiErrorMessage } from '@/lib/apiError';
import { growthText } from '@/lib/partner';
import { CaughtSlot, dexNumber, formatCaughtDay } from '@/lib/pokedex';
import PokemonSkills from './PokemonSkills';

interface IProps {
  slot: CaughtSlot;
  isPartner: boolean;
  onPick: (id: number) => Promise<void>;
  onClose: () => void;
}

const PartnerDialog = ({ slot, isPartner, onPick, onClose }: IProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameId = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const close = () => dialogRef.current?.close();

  const pick = async () => {
    setPending(true);
    setError(null);
    try {
      await onPick(slot.id);
      close();
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setPending(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={nameId}
      onClose={onClose}
      // Only a press on the backdrop has the dialog itself as its target.
      onClick={(e) => e.target === e.currentTarget && close()}
      // Held at the top, not in the middle: the window grows when the skills
      // arrive or one opens, and what is above them must not move.
      className="mx-auto mb-auto mt-4 max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-card bg-white p-0 text-navy shadow-card backdrop:bg-navy/60 open:flex sm:mt-[8vh] sm:max-h-[84vh]"
    >
      {/* Scrolls inside the dialog, whose round corners then cut the scrollbar. */}
      <div className="min-h-0 overflow-y-auto overscroll-contain">
        {/* Without a height of its own, and in reach while the skills scroll. */}
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <button
            type="button"
            onClick={close}
            className="m-1 h-[44px] shrink-0 rounded-full bg-white px-3 font-extrabold text-muted hover:underline"
          >
            Đóng
          </button>
        </div>
        <div className="flex flex-col items-center px-4 pb-5 pt-11 text-center sm:px-5">
          <PokemonImage id={slot.id} shiny={slot.shiny} size={144} />
          <p className="mt-2 text-sm font-bold text-muted">
            {dexNumber(slot.number)}
          </p>
          <h2
            id={nameId}
            lang="en"
            className="text-[22px] font-extrabold leading-tight"
          >
            {slot.name}
          </h2>
          {slot.shiny && (
            <p className="text-sm font-extrabold text-action-dark">
              <span aria-hidden="true">✨</span> Lấp lánh
            </p>
          )}
          <p className="text-sm text-muted">{formatCaughtDay(slot.caughtAt)}</p>
          {slot.growth && (
            <p className="mt-2 font-semibold">{growthText(slot.growth)}</p>
          )}
          {isPartner ? (
            <p className="mt-4 font-extrabold text-action-dark">
              Đang là bạn đồng hành
            </p>
          ) : (
            // aria-disabled, not disabled: a disabled button loses the focus,
            // and after a failure the learner should be able to press again.
            <Button
              type="button"
              aria-disabled={pending}
              onClick={pending ? undefined : pick}
              className="mt-4 w-full"
            >
              CHỌN LÀM BẠN ĐỒNG HÀNH
            </Button>
          )}
          {error && (
            <p role="alert" className="mt-3 text-incorrect">
              {error}
            </p>
          )}
          <PokemonSkills pokemonId={slot.id} />
        </div>
      </div>
    </dialog>
  );
};

export default PartnerDialog;
