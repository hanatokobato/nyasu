'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import PokemonImage from '@/app/components/PokemonImage';
import PokemonName from '@/app/components/PokemonName';
import { usePartner } from '@/hooks/pokedex/usePartner';
import {
  caughtCount,
  CaughtSlot,
  dexNumber,
  formatCaughtDay,
  PokedexSlot,
  pokedexSlots,
  regionSlots,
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
        {dexNumber(slot.number)}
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

const SlotList = ({
  slots,
  partnerId,
  onOpen,
}: {
  slots: PokedexSlot[];
  partnerId: number | null;
  // Left out when no partner can be picked.
  onOpen?: (slot: CaughtSlot, button: HTMLButtonElement) => void;
}) => (
  <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
    {slots.map((slot) =>
      onOpen && slot.kind === 'caught' ? (
        <li key={slot.id} className="rounded-card bg-white shadow-card">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(e) => onOpen(slot, e.currentTarget)}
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
);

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
  const slots = pokedexSlots(dex);
  const regions = regionSlots(dex);

  const pick = async (id: number) => {
    await pickPartner(id);
    setPicked(id);
    router.refresh();
  };

  const open = (slot: CaughtSlot, button: HTMLButtonElement) => {
    openerRef.current = button;
    setOpenSlot(slot);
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
        Đã bắt {caughtCount(slots)}/{slots.length}
      </p>
      {/* The forms come after 151 slots, too far down to be found by chance. */}
      {regions.length > 0 && (
        <p className="flex flex-wrap gap-x-5">
          {regions.map(({ region, slots: forms }) => (
            <a
              key={region}
              href={`#${region}`}
              className="py-2 font-extrabold text-action-dark hover:underline"
            >
              Dạng {region} {caughtCount(forms)}/{forms.length}
            </a>
          ))}
        </p>
      )}
      {canPick && partnerId === null && dex.caught.length > 0 && (
        <p className="mt-1 text-muted">
          Chạm vào một Pokémon để chọn bạn đồng hành.
        </p>
      )}
      <SlotList
        slots={slots}
        partnerId={partnerId}
        onOpen={canPick ? open : undefined}
      />
      {regions.map(({ region, slots: forms }) => (
        <section
          key={region}
          id={region}
          aria-labelledby={`${region}-heading`}
          className="mt-8 scroll-mt-4"
        >
          <h2
            id={`${region}-heading`}
            className="text-[22px] font-extrabold leading-tight"
          >
            Dạng {region}
          </h2>
          <p className="mt-1 font-semibold text-muted">
            Đã bắt {caughtCount(forms)}/{forms.length}
          </p>
          <SlotList
            slots={forms}
            partnerId={partnerId}
            onOpen={canPick ? open : undefined}
          />
        </section>
      ))}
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
