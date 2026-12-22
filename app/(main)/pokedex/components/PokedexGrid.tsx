'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import PokemonImage from '@/app/components/PokemonImage';
import PokemonName from '@/app/components/PokemonName';
import { usePartner } from '@/hooks/pokedex/usePartner';
import {
  CaughtSlot,
  dexNumber,
  formatCaughtDay,
  PokedexSlot,
  pokedexSlots,
} from '@/lib/pokedex';
import { Pokedex } from '@/types/api';
import PartnerDialog from './PartnerDialog';

const SlotContent = ({ slot }: { slot: PokedexSlot }) => {
  const shiny = slot.kind === 'caught' && slot.shiny;
  return (
    <>
      {slot.kind === 'unknown' ? (
        <>
          <span
            aria-hidden="true"
            className="flex h-[72px] w-[72px] items-center justify-center text-2xl font-extrabold text-line"
          >
            ???
          </span>
          <span className="sr-only">Chưa gặp</span>
        </>
      ) : (
        <PokemonImage
          id={slot.id}
          shiny={shiny}
          size={72}
          className={
            slot.kind === 'ran_away' ? 'brightness-0 opacity-25' : undefined
          }
        />
      )}
      <span className="mt-1 text-xs font-bold text-muted">
        {dexNumber(slot.id)}
      </span>
      {slot.kind !== 'unknown' && (
        <PokemonName
          name={slot.name}
          shiny={shiny}
          className="max-w-full break-words text-xs font-extrabold sm:text-sm"
        />
      )}
      {slot.kind === 'caught' && (
        <span className="text-xs text-muted">
          {formatCaughtDay(slot.caughtAt)}
        </span>
      )}
      {slot.kind === 'ran_away' && (
        <span className="text-xs text-muted">đã bỏ chạy</span>
      )}
    </>
  );
};

const PokedexGrid = ({ dex }: { dex: Pokedex }) => {
  const router = useRouter();
  const { pickPartner } = usePartner();
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const [openSlot, setOpenSlot] = useState<CaughtSlot | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  // Fresh data from the server beats the pick made here.
  useEffect(() => setPicked(null), [dex]);

  // An API older than partners sends no partner_id.
  const canPick = dex.partner_id !== undefined;
  const partnerId = picked ?? dex.partner_id;

  const pick = async (id: number) => {
    await pickPartner(id);
    setPicked(id);
    router.refresh();
  };

  // Safari doesn't focus a pressed button, so the browser alone would not
  // bring the focus back to it.
  const close = () => {
    setOpenSlot(null);
    openerRef.current?.focus();
  };

  return (
    <>
      <h1 className="text-[28px] font-extrabold leading-tight">Pokédex</h1>
      <p className="mt-1 font-semibold text-muted">
        Đã bắt {dex.caught.length}/{dex.total}
      </p>
      {canPick && partnerId === null && dex.caught.length > 0 && (
        <p className="mt-1 text-muted">
          Chạm vào một Pokémon để chọn bạn đồng hành.
        </p>
      )}
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
        {pokedexSlots(dex).map((slot) =>
          canPick && slot.kind === 'caught' ? (
            <li key={slot.id} className="rounded-card bg-white shadow-card">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(e) => {
                  openerRef.current = e.currentTarget;
                  setOpenSlot(slot);
                }}
                className="flex h-full w-full flex-col items-center rounded-card p-2 text-center"
              >
                <SlotContent slot={slot} />
                {slot.id === partnerId && (
                  <span className="mt-1 rounded-full bg-tint-orange px-2 py-0.5 text-xs font-extrabold text-action-dark">
                    Đồng hành
                  </span>
                )}
              </button>
            </li>
          ) : (
            <li
              key={slot.id}
              className="flex flex-col items-center rounded-card bg-white p-2 text-center shadow-card"
            >
              <SlotContent slot={slot} />
            </li>
          )
        )}
      </ul>
      {openSlot && (
        <PartnerDialog
          key={openSlot.id}
          slot={openSlot}
          isPartner={openSlot.id === partnerId}
          onPick={pick}
          onClose={close}
        />
      )}
    </>
  );
};

export default PokedexGrid;
