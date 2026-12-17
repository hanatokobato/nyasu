import PokemonImage from '@/app/components/PokemonImage';
import { dexNumber, formatCaughtDay, pokedexSlots } from '@/lib/pokedex';
import { Pokedex } from '@/types/api';

const PokedexGrid = ({ dex }: { dex: Pokedex }) => (
  <>
    <h1 className="text-[28px] font-extrabold leading-tight">Pokédex</h1>
    <p className="mt-1 font-semibold text-muted">
      Đã bắt {dex.caught.length}/{dex.total}
    </p>
    <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
      {pokedexSlots(dex).map((slot) => (
        <li
          key={slot.id}
          className="flex flex-col items-center rounded-card bg-white p-2 text-center shadow-card"
        >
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
              size={72}
              className={
                slot.kind === 'ran_away' ? 'brightness-0 opacity-25' : undefined
              }
            />
          )}
          <span className="mt-1 text-xs font-bold text-muted">
            {dexNumber(slot.id)}
          </span>
          {slot.kind !== 'unknown' && (
            <span
              lang="en"
              className="max-w-full break-words text-xs font-extrabold sm:text-sm"
            >
              {slot.name}
            </span>
          )}
          {slot.kind === 'caught' && (
            <span className="text-xs text-muted">
              {formatCaughtDay(slot.caughtAt)}
            </span>
          )}
          {slot.kind === 'ran_away' && (
            <span className="text-xs text-muted">đã bỏ chạy</span>
          )}
        </li>
      ))}
    </ul>
  </>
);

export default PokedexGrid;
