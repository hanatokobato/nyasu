import { PokedexToday, Pokemon } from '../types/api';

export type BattlePage = 'review' | 'learning';
export type BattleMoment = 'idle' | 'hit' | 'dodge' | 'faint';
// With the English names of its unlocked skills.
export type BattlePartner = Pokemon & { skills: string[] };
export interface Battle {
  foe: Pokemon | null;
  partner: BattlePartner | null;
}
// The battle of one round of questions, asked for while its page opens.
export type RoundBattle = Battle & { loading: boolean };

// The word whose right answer is showing already counts, so the hit lands
// with the result banner.
export const hpLeft = (
  total: number,
  passed: number,
  hitShowing: boolean
): number => Math.max(0, total - passed - (hitShowing ? 1 : 0));

export const battleMoment = (
  left: number,
  hitShowing: boolean,
  dodgeShowing: boolean
): BattleMoment => {
  if (left === 0) return 'faint';
  if (hitShowing) return 'hit';
  if (dodgeShowing) return 'dodge';
  return 'idle';
};

// The partner and Nyasu take turns, the partner first. Hits count from 1.
export const partnerHits = (hit: number): boolean => hit % 2 === 1;

// Learning catches only when nothing is due, so the learning page fights only
// then; an unknown due count means no fight.
export const battleFoe = (
  today: PokedexToday | null,
  page: BattlePage,
  dueCount: number | null
): Pokemon | null => {
  if (today?.state !== 'wild' || !today.pokemon) return null;
  if (page === 'learning' && dueCount !== 0) return null;
  return today.pokemon;
};
