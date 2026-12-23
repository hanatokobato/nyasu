import { ReactNode } from 'react';
import Link from 'next/link';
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

interface ILink {
  href: string;
  label: string;
}

// One word to the eye: it never breaks over two lines.
const SHINY = 'lấp\u00a0lánh';
const POKEDEX_LINK: ILink = { href: '/pokedex', label: 'Xem Pokédex →' };

// `action` is a filled button, kept for what no other part of home offers:
// due words already have the review card's button, and the Pokédex is in the
// top nav, so it is a plain `link`.
const cardCopy = (
  today: PokedexToday,
  dueCount: number
): { title: ReactNode; text?: string; action?: ILink; link?: ILink } => {
  const name = <span lang="en">{today.pokemon?.name}</span>;
  const shiny = today.pokemon?.shiny;
  switch (today.state) {
    case 'wild':
      return {
        title: (
          <>
            Nyasu phát hiện một {name} {shiny ? SHINY : 'hoang dã'}!
          </>
        ),
        ...(dueCount > 0
          ? { text: `Ôn ${dueCount} từ đến hạn để bắt nó.` }
          : {
              text: 'Học từ mới hôm nay để bắt nó.',
              action: { href: '/decks', label: 'HỌC TỪ MỚI →' },
            }),
      };
    case 'caught':
      return {
        title: (
          <>
            Đã bắt được {name}
            {shiny && ` ${SHINY}`}!
          </>
        ),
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
      return { title: 'Bạn đã bắt được tất cả Pokémon!', link: POKEDEX_LINK };
  }
};

const EncounterCard = ({ today, dueCount, justCaught }: IProps) => {
  const { title, text, action, link } = cardCopy(today, dueCount);
  // The button starts where the words start, as wide as the app's other
  // action links. On a phone it takes the card's whole width under the
  // picture instead.
  const pictureClass = action ? 'sm:row-span-2' : undefined;
  const content = (
    <div className="grid grid-cols-[auto_1fr] items-center gap-4 [&_[data-shiny-mark]]:animate-shiny-twinkle motion-reduce:[&_[data-shiny-mark]]:animate-none">
      {today.pokemon ? (
        <PokemonImage
          id={today.pokemon.id}
          shiny={today.pokemon.shiny}
          size={96}
          className={pictureClass}
        />
      ) : (
        <NyasuImage size={96} alt="" className={pictureClass} />
      )}
      <div className="min-w-0">
        <h2 className="text-lg font-extrabold leading-snug">
          {justCaught && <span lang="en">Gotcha! </span>}
          {title}
        </h2>
        {text && <p className="mt-1 text-muted">{text}</p>}
        {link && (
          <Link
            href={link.href}
            className="mt-2 inline-block font-extrabold text-action-dark hover:underline"
          >
            {link.label}
          </Link>
        )}
      </div>
      {action && (
        <ActionLink
          href={action.href}
          className="col-span-2 w-full sm:col-span-1 sm:col-start-2 sm:mx-0 sm:w-60"
        >
          {action.label}
        </ActionLink>
      )}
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
