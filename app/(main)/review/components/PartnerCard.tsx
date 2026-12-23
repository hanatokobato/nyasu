'use client';

import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PokeBall from '@/app/components/PokeBall';
import PokemonImage from '@/app/components/PokemonImage';
import PokemonName from '@/app/components/PokemonName';
import Button from '@/app/components/buttons/Button';
import { usePartner } from '@/hooks/pokedex/usePartner';
import { apiErrorMessage } from '@/lib/apiError';
import {
  canEvolve,
  EVOLVE_GLOW_MS,
  EVOLVE_PICTURE_LIMIT_MS,
  Evolved,
  growthLeft,
  shownPartner,
} from '@/lib/partner';
import { Partner, PartnerForm } from '@/types/api';
import { progressPercent } from './ReviewProgress';

const LABEL = 'Bạn đồng hành';

interface IProps {
  partner: Partner | null;
  canPick: boolean;
}

const GrowthBar = ({ points, goal }: { points: number; goal: number }) => (
  <div className="mt-2 flex items-center gap-3">
    <div
      role="progressbar"
      aria-label="Tiến độ tiến hóa"
      aria-valuemin={0}
      aria-valuemax={goal}
      aria-valuenow={points}
      className="h-2.5 flex-1 rounded-full bg-line"
    >
      <div
        className="h-full rounded-full bg-action-gradient"
        style={{ width: `${progressPercent(points, goal)}%` }}
      />
    </div>
    <span className="shrink-0 text-sm font-extrabold tabular-nums text-muted">
      {points}/{goal}
    </span>
  </div>
);

const FormChoice = ({
  forms,
  shiny,
  chosen,
  onChoose,
}: {
  forms: PartnerForm[];
  shiny: boolean;
  chosen: number | null;
  onChoose: (id: number) => void;
}) => (
  <fieldset className="mt-4">
    <legend className="font-semibold text-muted">Chọn một dạng:</legend>
    <div
      className={`mt-2 grid gap-2 ${
        forms.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
      }`}
    >
      {forms.map((form) => (
        <label key={form.id} className="cursor-pointer">
          <input
            type="radio"
            name="next-form"
            checked={chosen === form.id}
            onChange={() => onChoose(form.id)}
            className="peer sr-only"
          />
          <span className="flex h-full flex-col items-center rounded-button border-2 border-line p-2 text-center peer-checked:border-navy peer-checked:bg-page peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy">
            <PokemonImage id={form.id} shiny={shiny} size={72} />
            <span lang="en" className="text-sm font-extrabold">
              {form.name}
            </span>
            {form.in_pokedex && (
              <span className="text-xs text-muted">đã có</span>
            )}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

// The old form turns white while the new one's picture loads unseen, so the
// change never shows an empty space.
const EvolveGlow = ({
  from,
  to,
  onDone,
}: {
  from: Partner;
  to: Partner;
  onDone: () => void;
}) => {
  const [timeUp, setTimeUp] = useState(false);
  const [pictureReady, setPictureReady] = useState(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setTimeUp(true), EVOLVE_GLOW_MS),
      setTimeout(() => setPictureReady(true), EVOLVE_PICTURE_LIMIT_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (timeUp && pictureReady) onDone();
  }, [timeUp, pictureReady, onDone]);

  return (
    <div
      data-evolve-glow
      className="relative h-24 w-24 rounded-full bg-hero-gradient"
    >
      <PokemonImage
        id={from.id}
        shiny={from.shiny}
        size={96}
        className="animate-evolve-glow motion-reduce:animate-none"
      />
      <div data-evolve-next className="absolute inset-0 opacity-0">
        <PokemonImage
          id={to.id}
          shiny={to.shiny}
          size={96}
          priority
          onLoad={() => setPictureReady(true)}
          onError={() => setPictureReady(true)}
        />
      </div>
    </div>
  );
};

// For when the pressed button is gone, and the focus with it.
const keepFocus = (card: HTMLElement | null) => {
  if (document.activeElement === document.body) {
    card?.focus({ preventScroll: true });
  }
};

const PartnerCard = ({ partner: current, canPick }: IProps) => {
  const router = useRouter();
  const { evolvePartner } = usePartner();
  const cardRef = useRef<HTMLElement>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ about: number; text: string } | null>(
    null
  );
  const [evolved, setEvolved] = useState<Evolved | null>(null);
  const [glowing, setGlowing] = useState(false);

  // Once home has the new form, an old one is no longer late data: the learner
  // picked it again on another device.
  useEffect(() => {
    setEvolved((last) => {
      if (!last || !current) return last;
      if (current.id === last.to.id) return { ...last, passed: [] };
      return last.passed.includes(current.id) ? last : null;
    });
  }, [current]);

  useEffect(() => {
    if (evolved && !glowing) keepFocus(cardRef.current);
  }, [evolved, glowing]);

  const { partner, justEvolved } = shownPartner(current, evolved);
  const evolvable = partner && canEvolve(partner) ? partner.id : null;

  // Evolved or switched somewhere else: the message no longer fits the card.
  useEffect(() => {
    if (!error || error.about === evolvable) return;
    setError(null);
    keepFocus(cardRef.current);
  }, [error, evolvable]);

  if (!partner) {
    if (!canPick) return null;
    return (
      <section
        data-partner-card
        aria-label={LABEL}
        className="grid grid-cols-[auto_1fr] items-center gap-4 rounded-card bg-white p-5 shadow-card"
      >
        <PokeBall size={64} />
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold leading-snug">
            Chọn bạn đồng hành
          </h2>
          <p className="mt-1 text-muted">Mỗi từ bạn học sẽ giúp nó lớn lên.</p>
          <Link
            href="/pokedex"
            className="mt-2 inline-block font-extrabold text-action-dark hover:underline"
          >
            Mở Pokédex để chọn →
          </Link>
        </div>
      </section>
    );
  }

  const evolve = async (form: number) => {
    setPending(true);
    setError(null);
    try {
      const { partner: to, new_in_pokedex: isNew } = await evolvePartner(form);
      setEvolved((last) => ({
        from: partner,
        to,
        isNew,
        passed: [...(last?.passed ?? []), partner.id],
      }));
      setChosen(null);
      setGlowing(
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
      // At once: leaving during the glow must not bring the old form back.
      router.refresh();
    } catch (e) {
      setError({ about: partner.id, text: apiErrorMessage(e) });
      // Evolved or switched somewhere else: show what is true now.
      if (axios.isAxiosError(e) && e.response?.status === 409) router.refresh();
    } finally {
      setPending(false);
    }
  };

  const glow = justEvolved && glowing;
  const done = justEvolved && !glowing;
  const name = <PokemonName name={partner.name} shiny={partner.shiny} />;
  const forms = partner.next_forms;
  const ready = canEvolve(partner) && !glow;
  const form = forms.length > 1 ? chosen : forms[0]?.id;

  const title = () => {
    const old = (
      <PokemonName name={evolved?.from.name} shiny={evolved?.from.shiny} />
    );
    if (glow) return <>{old} đang tiến hóa!</>;
    if (done) {
      return (
        <>
          {old} đã tiến hóa thành {name}!
        </>
      );
    }
    return ready ? <>{name} đã sẵn sàng tiến hóa!</> : name;
  };

  return (
    <section
      ref={cardRef}
      tabIndex={-1}
      data-partner-card
      aria-label={LABEL}
      className="rounded-card bg-white p-5 shadow-card focus:outline-none"
    >
      <p role="status" className="sr-only">
        {done && title()}
      </p>
      <div className="grid grid-cols-[auto_1fr] items-center gap-4">
        {glow && evolved ? (
          <EvolveGlow
            from={evolved.from}
            to={evolved.to}
            onDone={() => setGlowing(false)}
          />
        ) : (
          <PokemonImage id={partner.id} shiny={partner.shiny} size={96} />
        )}
        <div className="min-w-0">
          {!ready && !justEvolved && (
            <p className="text-sm font-semibold text-muted">{LABEL}</p>
          )}
          <h2 className="text-lg font-extrabold leading-snug">{title()}</h2>
          {done && evolved?.isNew && (
            <p className="mt-1 text-muted">Đã thêm vào Pokédex.</p>
          )}
          {!ready && !glow && (
            <>
              {partner.goal !== null && (
                <GrowthBar points={partner.points} goal={partner.goal} />
              )}
              <p className="mt-1 text-muted">{growthLeft(partner)}</p>
            </>
          )}
        </div>
      </div>
      {ready && (
        <>
          {forms.length > 1 && (
            <FormChoice
              forms={forms}
              shiny={partner.shiny}
              chosen={chosen}
              onChoose={setChosen}
            />
          )}
          {/* aria-disabled while it waits: a disabled button loses the focus,
              and after a failure the learner should be able to press again. */}
          <Button
            type="button"
            disabled={!form}
            aria-disabled={pending}
            onClick={() => form && !pending && evolve(form)}
            className="mt-4 w-full"
          >
            TIẾN HÓA →
          </Button>
        </>
      )}
      {error && (
        <p role="alert" className="mt-3 text-incorrect">
          {error.text}
        </p>
      )}
    </section>
  );
};

export default PartnerCard;
