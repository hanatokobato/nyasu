import { sample } from 'lodash';
import { ReactNode, useMemo } from 'react';
import NyasuImage from '@/app/components/NyasuImage';
import PokemonImage from '@/app/components/PokemonImage';
import PokemonName from '@/app/components/PokemonName';
import { BattleMoment, BattlePartner, partnerHits } from '@/lib/battle';
import { Pokemon } from '@/types/api';
import { progressPercent } from './ReviewProgress';

// Shared with the slot, so a battle arriving after the question doesn't move it.
export const BATTLE_ROW_HEIGHT = 'h-16';

export const BattleSlot = () => (
  <div aria-hidden="true" data-battle-slot className={BATTLE_ROW_HEIGHT} />
);

const FOE_MOTION: Record<BattleMoment, string> = {
  idle: '',
  hit: 'animate-battle-hit motion-reduce:animate-none',
  dodge: 'animate-battle-dodge motion-reduce:animate-none',
  faint:
    'animate-battle-faint motion-reduce:animate-none motion-reduce:opacity-30',
};

// The name of a skill stays in one piece when the text needs a second line.
const using = (skill: string) => (
  <>
    dùng{' '}
    <span className="whitespace-nowrap">
      <span lang="en">{skill}</span>!
    </span>
  </>
);

const caption = (
  moment: BattleMoment,
  name: ReactNode,
  attacker: Pokemon | null,
  skill?: string
): ReactNode => {
  switch (moment) {
    case 'hit':
      return attacker ? (
        <>
          <span lang="en">{attacker.name}</span>{' '}
          {skill ? using(skill) : 'tấn công!'}
        </>
      ) : (
        <>Nyasu {using('Pay Day')}</>
      );
    case 'dodge':
      return <>{name} né được!</>;
    case 'faint':
      return <>{name} đã gục ngã!</>;
    default:
      return null;
  }
};

interface IProps {
  foe: Pokemon;
  partner?: BattlePartner | null;
  total: number;
  left: number;
  moment: BattleMoment;
  label: string;
}

const BattleRow = ({ foe, partner, total, left, moment, label }: IProps) => {
  const name = <span lang="en">{foe.name}</span>;
  // null: Nyasu's turn.
  const attacker = partner && partnerHits(total - left) ? partner : null;
  // One of the unlocked skills, if any, picked when the partner's turn comes:
  // the row can render again while the result shows.
  const skill = useMemo(() => sample(attacker?.skills), [attacker]);

  return (
    <div data-battle className={`flex items-center gap-3 ${BATTLE_ROW_HEIGHT}`}>
      {partner ? (
        <div className="flex shrink-0 items-end">
          <NyasuImage size={48} alt="" className="shrink-0" />
          <PokemonImage
            id={partner.id}
            shiny={partner.shiny}
            size={40}
            className="-ml-3"
          />
        </div>
      ) : (
        <NyasuImage size={48} alt="" className="shrink-0" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2 text-sm font-extrabold">
          <PokemonName name={foe.name} shiny={foe.shiny} className="truncate" />
          <span className="shrink-0 tabular-nums text-muted">
            HP {left}/{total}
          </span>
        </div>
        {/* The bar keeps the progress bar's meaning: words passed of total. */}
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={total - left}
          className="h-2.5 rounded-full bg-line"
        >
          <div
            className="h-full rounded-full bg-action-gradient transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${progressPercent(left, total)}%` }}
          />
        </div>
        {/* The result banner already announces each answer. A long text goes
            on in the free space under the row. */}
        <p
          aria-hidden="true"
          data-battle-caption
          className="h-4 text-xs font-semibold leading-4 text-muted"
        >
          {caption(moment, name, attacker, skill)}
        </p>
      </div>
      <span data-battle-foe className={`block shrink-0 ${FOE_MOTION[moment]}`}>
        <PokemonImage id={foe.id} shiny={foe.shiny} size={56} />
      </span>
    </div>
  );
};

export default BattleRow;
