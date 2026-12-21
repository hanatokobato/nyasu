import { ReactNode } from 'react';
import NyasuImage from '@/app/components/NyasuImage';
import PokemonImage from '@/app/components/PokemonImage';
import { ActionLink } from '@/app/components/buttons/Button';
import { PokedexToday } from '@/types/api';
import PokeBall from '@/app/components/PokeBall';

interface IProps {
  today: PokedexToday;
  dueCount: number;
  justCaught: boolean;
}

const POKEDEX_LINK = { href: '/pokedex', label: 'XEM POKÉDEX' };

const cardCopy = (
  today: PokedexToday,
  dueCount: number
): { title: ReactNode; text?: string; link: typeof POKEDEX_LINK } => {
  const name = <span lang="en">{today.pokemon?.name}</span>;
  switch (today.state) {
    case 'wild':
      return {
        title: <>Nyasu phát hiện một {name} hoang dã!</>,
        ...(dueCount > 0
          ? {
              text: `Ôn ${dueCount} từ đến hạn để bắt nó.`,
              link: { href: '/review', label: 'ÔN TẬP ĐỂ BẮT →' },
            }
          : {
              text: 'Học từ mới hôm nay để bắt nó.',
              link: { href: '/decks', label: 'HỌC TỪ MỚI →' },
            }),
      };
    case 'caught':
      return {
        title: <>Đã bắt được {name}!</>,
        text: 'Ngày mai sẽ có Pokémon mới.',
        link: POKEDEX_LINK,
      };
    case 'rest':
      return {
        title: 'Hôm nay chưa có gì để học, Nyasu đang nghỉ.',
        text: 'Pokémon sẽ xuất hiện khi có từ cần ôn.',
        link: POKEDEX_LINK,
      };
    default:
      return { title: 'Bạn đã bắt đủ 151 Pokémon!', link: POKEDEX_LINK };
  }
};

const EncounterCard = ({ today, dueCount, justCaught }: IProps) => {
  const { title, text, link } = cardCopy(today, dueCount);
  // The button starts where the words start. On a phone it takes the card's
  // whole width under the picture instead, since a label like ÔN TẬP ĐỂ BẮT →
  // doesn't fit beside it.
  const content = (
    <div className="grid grid-cols-[auto_1fr] items-center gap-4">
      {today.pokemon ? (
        <PokemonImage
          id={today.pokemon.id}
          size={96}
          className="sm:row-span-2"
        />
      ) : (
        <NyasuImage size={96} alt="" className="sm:row-span-2" />
      )}
      <div className="min-w-0">
        <h2 className="text-lg font-extrabold leading-snug">
          {justCaught && <span lang="en">Gotcha! </span>}
          {title}
        </h2>
        {text && <p className="mt-1 text-muted">{text}</p>}
      </div>
      <ActionLink
        href={link.href}
        className="col-span-2 w-full sm:col-span-1 sm:col-start-2 sm:mx-0 sm:max-w-xs"
      >
        {link.label}
      </ActionLink>
    </div>
  );

  return (
    <div className="relative rounded-card bg-white p-5 shadow-card">
      {justCaught ? (
        // CSS only: the ball shakes, then the catch fades in. With reduced
        // motion there is no ball, and the catch shows at once.
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -ml-8 -mt-8 h-16 w-16 origin-bottom animate-ball-shake motion-reduce:hidden"
          >
            <PokeBall className="h-full w-full" />
          </div>
          <div className="animate-catch-reveal motion-reduce:animate-none">
            {content}
          </div>
        </>
      ) : (
        content
      )}
    </div>
  );
};

export default EncounterCard;
