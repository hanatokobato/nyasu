'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ActionLink } from '@/app/components/buttons/Button';
import SoundButton from '@/app/components/buttons/SoundButton';
import { useSkills } from '@/hooks/pokedex/useSkills';
import { markSentence } from '@/lib/markSentence';
import { playSound } from '@/lib/playSound';
import { skillPicture } from '@/lib/skillPictures';
import { skillSound } from '@/lib/skillSounds';
import { skillWait } from '@/lib/skillWait';
import { Skill, SkillStateEnum } from '@/types/api';

// A slot lights up as its skill gets closer.
const STATES: Record<
  SkillStateEnum,
  { icon?: string; text: string; slot: string; color: string }
> = {
  locked: {
    icon: '🔒',
    text: 'Chưa mở',
    slot: 'bg-page',
    color: 'text-muted',
  },
  learning: {
    text: 'Đang học',
    slot: 'bg-tint-orange',
    color: 'text-action-dark',
  },
  unlocked: {
    icon: '✓',
    text: 'Đã mở',
    slot: 'bg-tint-green',
    color: 'text-correct',
  },
};

// Counts down by itself, and becomes the link once the word is due.
const ReviewWait = ({ nextReviewAt }: { nextReviewAt: string }) => {
  const [now, setNow] = useState(() => new Date());
  const wait = skillWait(nextReviewAt, now);
  const due = wait === null;

  useEffect(() => {
    if (due) return;
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [due]);

  return due ? (
    <Link
      href="/pokedex/review"
      className="mt-2 inline-block py-2 font-extrabold text-action-dark hover:underline"
    >
      Ôn để mở →
    </Link>
  ) : (
    <p className="mt-2 py-2 font-semibold text-muted">{wait}</p>
  );
};

const SkillDetails = ({
  skill: { key, fields, effect, state, next_review_at: nextReviewAt },
  pokemonId,
}: {
  skill: Skill;
  pokemonId: number;
}) => {
  const sound = skillSound(key);
  return (
    <>
      {effect && (
        <div className="mb-3 border-b border-line pb-3">
          <h4 className="text-sm font-extrabold text-muted">
            Trong game Pokémon
          </h4>
          <p lang="en" className="mt-1">
            {effect.sentence}
          </p>
          <p className="mt-1 text-muted">{effect.translate}</p>
        </div>
      )}
      <div className="flex items-center gap-3">
        <div className="min-w-0">
          <p
            lang="en"
            className="break-words text-[22px] font-extrabold leading-tight"
          >
            {fields.word}
          </p>
          <p lang="en" className="text-muted">
            {fields.spelling}
          </p>
        </div>
        {sound && <SoundButton onClick={() => playSound(sound)} />}
      </div>
      <p className="mt-3 inline-block rounded-full bg-tint-orange px-3 py-1 font-semibold text-action-dark">
        {fields.translate}
      </p>
      <p lang="en" className="mt-3">
        {markSentence(fields.example.sentence, (word) => (
          <b>{word}</b>
        ))}
      </p>
      <p className="mt-1 text-muted">{fields.example.translate}</p>
      {state === 'locked' && (
        <ActionLink
          href={`/pokedex/learn?pokemon=${pokemonId}&skill=${key}`}
          className="mt-4"
        >
          HỌC TỪ NÀY
        </ActionLink>
      )}
      {state === 'learning' && nextReviewAt && (
        <ReviewWait nextReviewAt={nextReviewAt} />
      )}
    </>
  );
};

// The skills of a caught Pokémon, one open at a time. Nothing until they
// arrive, and nothing when they don't, as from an API older than skills.
const PokemonSkills = ({ pokemonId }: { pokemonId: number }) => {
  const id = useId();
  const { loadSkills } = useSkills();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const openRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    let active = true;
    loadSkills(pokemonId)
      .then((loaded) => active && setSkills(loaded))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [loadSkills, pokemonId]);

  // On a phone the open part can end below the window's edge, and closing
  // another one moves this one up.
  useEffect(() => {
    if (!openKey) return;
    openRef.current?.scrollIntoView({
      block: 'nearest',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  }, [openKey]);

  if (skills.length === 0) return null;

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="mt-6 self-stretch text-left"
    >
      <h3 id={`${id}-heading`} className="text-lg font-extrabold leading-snug">
        Kỹ năng
      </h3>
      <ul className="mt-2 space-y-2">
        {skills.map((skill) => {
          const { icon, text, slot, color } = STATES[skill.state];
          const isOpen = skill.key === openKey;
          const detailsId = `${id}-${skill.key}`;
          const picture = skillPicture(skill.key);
          return (
            <li
              key={skill.key}
              ref={isOpen ? openRef : undefined}
              className={`scroll-mb-5 scroll-mt-14 rounded-button ${slot}`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={detailsId}
                onClick={() => setOpenKey(isOpen ? null : skill.key)}
                className="flex min-h-[48px] w-full items-center gap-2 rounded-button pl-1 pr-3.5 text-left font-extrabold"
              >
                {/* 4 px inside the row on every side, so its corners follow the row's.
                    The file is 160 px and served as it is: the server's own copy
                    would be at most 96 px, soft on a 3x phone screen. */}
                {picture ? (
                  <Image
                    src={picture}
                    width={40}
                    height={40}
                    unoptimized
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-xl outline outline-1 -outline-offset-1 outline-black/[.06]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-10 w-10 shrink-0 rounded-xl bg-black/[.05]"
                  />
                )}
                {/* Under 360 px a long name and a state don't fit side by side
                    next to the picture, so the state goes under the name. */}
                <span className="flex min-w-0 flex-1 items-center gap-2 max-[359px]:flex-col max-[359px]:items-start max-[359px]:gap-0">
                  <span
                    lang="en"
                    className="min-w-0 flex-1 max-[359px]:leading-5"
                  >
                    {skill.name}
                  </span>
                  <span
                    className={`shrink-0 text-sm max-[359px]:leading-5 ${color}`}
                  >
                    {icon && <span aria-hidden="true">{icon} </span>}
                    {text}
                  </span>
                </span>
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`shrink-0 transition-transform motion-reduce:transition-none ${color} ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                >
                  <path d="m3 6 5 5 5-5" />
                </svg>
              </button>
              {isOpen && (
                <div id={detailsId} className="px-0.5 pb-0.5">
                  <div className="rounded-field bg-white px-3 py-3.5">
                    <SkillDetails skill={skill} pokemonId={pokemonId} />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default PokemonSkills;
