import { Pokedex, PokedexToday } from '../types/api';
import { Growth } from './partner';

// Home plays the catch moment for a catch made within this time.
export const CATCH_MOMENT_MS = 2 * 60 * 1000;

export const isJustCaught = (today: PokedexToday, now: Date) =>
  today.state === 'caught' &&
  today.caught_at !== null &&
  now.getTime() - new Date(today.caught_at).getTime() < CATCH_MOMENT_MS;

interface Place {
  id: number;
  // The number to show. A regional form shares it with the usual form.
  number: number;
}

export type PokedexSlot = Place &
  (
    | {
        kind: 'caught';
        name: string;
        shiny: boolean;
        caughtAt: string;
        // null when the API is older than partners.
        growth: Growth | null;
      }
    | { kind: 'ran_away'; name: string }
    | { kind: 'unknown' }
  );

export type CaughtSlot = Extract<PokedexSlot, { kind: 'caught' }>;

const slotsAt = (dex: Pokedex, places: Place[]): PokedexSlot[] => {
  const caught = new Map(dex.caught.map((p) => [p.id, p]));
  const ranAway = new Map(dex.ran_away.map((p) => [p.id, p]));
  return places.map(({ id, number }): PokedexSlot => {
    const c = caught.get(id);
    if (c) {
      const { name, shiny, caught_at: caughtAt, points, goal, words } = c;
      const growth = points === undefined ? null : { points, goal, words };
      return { id, number, kind: 'caught', name, shiny, caughtAt, growth };
    }
    const r = ranAway.get(id);
    if (r) return { id, number, kind: 'ran_away', name: r.name };
    return { id, number, kind: 'unknown' };
  });
};

export const pokedexSlots = (dex: Pokedex): PokedexSlot[] =>
  slotsAt(
    dex,
    Array.from({ length: dex.total }, (_, i) => ({ id: i + 1, number: i + 1 }))
  );

// The last number of each generation.
const GENERATION_ENDS = [151, 251, 386, 493, 649, 721];

// The slots without the forms. Only the generations that the API has, when it is
// older than the newest one.
export const generationSlots = (
  dex: Pokedex
): { generation: number; slots: PokedexSlot[] }[] => {
  const slots = pokedexSlots(dex);
  return GENERATION_ENDS.map((end, i) => ({
    generation: i + 1,
    slots: slots.slice(GENERATION_ENDS[i - 1] ?? 0, end),
  })).filter((part) => part.slots.length > 0);
};

// None when the API is older than the forms.
export const regionSlots = (
  dex: Pokedex
): { region: string; slots: PokedexSlot[] }[] => {
  const forms = dex.forms ?? [];
  const regions = Array.from(new Set(forms.map((form) => form.region)));
  return regions.map((region) => ({
    region,
    slots: slotsAt(
      dex,
      forms.filter((form) => form.region === region)
    ),
  }));
};

export const caughtCount = (slots: PokedexSlot[]) =>
  slots.filter((slot) => slot.kind === 'caught').length;

export const dexNumber = (number: number) =>
  `#${String(number).padStart(3, '0')}`;

// dd/mm of the Vietnam day, the day the learner studied, whatever the
// server's time zone.
export const formatCaughtDay = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(iso));
