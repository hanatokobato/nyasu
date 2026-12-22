import { Partner } from '../types/api';

export type Growth = Pick<Partner, 'points' | 'goal' | 'words'>;

export const canEvolve = ({ points, goal }: Growth): boolean =>
  goal !== null && points >= goal;

export const growthLeft = ({ points, goal, words }: Growth): string =>
  goal === null
    ? `Đã cùng bạn học ${words} từ.`
    : `Còn ${goal - points} từ để tiến hóa.`;

export const growthText = (growth: Growth): string => {
  const { points, goal, words } = growth;
  if (goal === null) return `Đã cùng bạn học ${words} từ.`;
  return canEvolve(growth)
    ? 'Đã sẵn sàng tiến hóa!'
    : `${points}/${goal} từ để tiến hóa`;
};

export const EVOLVE_GLOW_MS = 1500;
// The glow waits for the new form's picture, but no longer than this.
export const EVOLVE_PICTURE_LIMIT_MS = 5000;

export interface Evolved {
  from: Partner;
  to: Partner;
  isNew: boolean;
  // Every form left behind since home opened, `from` included.
  passed: number[];
}

// Home's data is refreshed after an evolution, so until that arrives it still
// has a form the partner has left behind.
export const shownPartner = (
  current: Partner | null,
  evolved: Evolved | null
): { partner: Partner | null; justEvolved: boolean } => {
  if (evolved && current) {
    if (current.id === evolved.to.id) {
      return { partner: current, justEvolved: true };
    }
    if (evolved.passed.includes(current.id)) {
      return { partner: evolved.to, justEvolved: true };
    }
  }
  return { partner: current, justEvolved: false };
};
