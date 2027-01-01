'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ActionLink } from '@/app/components/buttons/Button';
import PokemonImage from '@/app/components/PokemonImage';
import PokemonName from '@/app/components/PokemonName';
import { usePartner } from '@/hooks/pokedex/usePartner';
import {
  caughtCount,
  CaughtSlot,
  dexNumber,
  formatCaughtDay,
  generationSlots,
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

const slotButtonId = (id: number) => `pokemon-${id}`;

const SlotList = ({
  slots,
  partnerId,
  onOpen,
}: {
  slots: PokedexSlot[];
  partnerId: number | null;
  // Left out when no partner can be picked.
  onOpen?: (id: number) => void;
}) => (
  <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
    {slots.map((slot) =>
      onOpen && slot.kind === 'caught' ? (
        <li key={slot.id} className="rounded-card bg-white shadow-card">
          <button
            type="button"
            id={slotButtonId(slot.id)}
            aria-haspopup="dialog"
            onClick={() => onOpen(slot.id)}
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

interface IProps {
  dex: Pokedex;
  // The Pokémon in the address, whose window opens by itself.
  linkedId: number | null;
}

const PokedexGrid = ({ dex, linkedId }: IProps) => {
  const router = useRouter();
  const { pickPartner } = usePartner();
  const [openId, setOpenId] = useState(linkedId);
  const [picked, setPicked] = useState<number | null>(null);

  // Fresh data from the server beats the pick made here.
  useEffect(() => setPicked(null), [dex]);

  // An API older than partners sends no partner_id.
  const canPick = dex.partner_id !== undefined;
  const partnerId = picked ?? dex.partner_id;
  // Neither has an API older than skills.
  const skillsDue = dex.skills_due ?? 0;
  const slots = pokedexSlots(dex);
  const parts = [
    ...generationSlots(dex).map((part) => ({
      id: `generation-${part.generation}`,
      title: `Thế hệ ${part.generation}`,
      slots: part.slots,
    })),
    ...regionSlots(dex).map((part) => ({
      id: part.region,
      title: `Dạng ${part.region}`,
      slots: part.slots,
    })),
  ];
  const openSlot = parts
    .flatMap((part) => part.slots)
    .find(
      (slot): slot is CaughtSlot => slot.id === openId && slot.kind === 'caught'
    );

  const pick = async (id: number) => {
    await pickPartner(id);
    setPicked(id);
    router.refresh();
  };

  // Safari doesn't focus a pressed button, and a window opened by the address
  // had none, so the browser alone would not bring the focus to the slot.
  const close = (id: number) => {
    setOpenId(null);
    document.getElementById(slotButtonId(id))?.focus();
    // Loading the page again must not open the window again.
    if (linkedId !== null) router.replace('/pokedex', { scroll: false });
  };

  return (
    <>
      <h1 className="text-[28px] font-extrabold leading-tight">Pokédex</h1>
      <p className="mt-1 font-semibold text-muted">
        Đã bắt {caughtCount(slots)}/{slots.length}
      </p>
      {/* A part is too long for the next one to be found by chance. */}
      <p className="flex flex-wrap gap-x-5">
        {parts.map((part) => (
          <a
            key={part.id}
            href={`#${part.id}`}
            className="py-2 font-extrabold text-action-dark hover:underline"
          >
            {part.title}: {caughtCount(part.slots)}/{part.slots.length}
          </a>
        ))}
      </p>
      {canPick && partnerId === null && dex.caught.length > 0 && (
        <p className="mt-1 text-muted">
          Chạm vào một Pokémon để chọn bạn đồng hành.
        </p>
      )}
      {skillsDue > 0 && (
        <ActionLink href="/pokedex/review" className="mt-4 w-full max-w-xs">
          ÔN KỸ NĂNG ({skillsDue}) →
        </ActionLink>
      )}
      {parts.map((part) => (
        <section
          key={part.id}
          id={part.id}
          aria-labelledby={`${part.id}-heading`}
          className="mt-8 scroll-mt-4"
        >
          <h2
            id={`${part.id}-heading`}
            className="text-[22px] font-extrabold leading-tight"
          >
            {part.title}
          </h2>
          <p className="mt-1 font-semibold text-muted">
            Đã bắt {caughtCount(part.slots)}/{part.slots.length}
          </p>
          <SlotList
            slots={part.slots}
            partnerId={partnerId}
            onOpen={canPick ? setOpenId : undefined}
          />
        </section>
      ))}
      <Link
        href="/pokedex/credits"
        className="mx-auto mt-8 block w-fit py-2 text-sm text-muted hover:underline"
      >
        Nguồn âm thanh và hình ảnh
      </Link>
      {openSlot && (
        <PartnerDialog
          key={openSlot.id}
          slot={openSlot}
          isPartner={openSlot.id === partnerId}
          onPick={pick}
          onClose={() => close(openSlot.id)}
        />
      )}
    </>
  );
};

export default PokedexGrid;
