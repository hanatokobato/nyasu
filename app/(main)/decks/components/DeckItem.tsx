import Image from 'next/image';
import { DeckListItem } from '@/types/api';

interface IProps {
  deck: DeckListItem;
}

const chip = 'mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold';

const DeckItem: React.FC<IProps> = ({ deck }) => {
  return (
    <div
      className={`mb-3 flex items-center gap-4 rounded-card bg-white p-4 shadow-card ${
        deck.has_unlearned_card ? '' : 'cursor-not-allowed'
      }`}
    >
      {deck.photo_url ? (
        <Image
          src={deck.photo_url}
          width={72}
          height={72}
          alt=""
          className="h-[72px] w-[72px] shrink-0 rounded-field object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="h-[72px] w-[72px] shrink-0 rounded-field bg-page"
        />
      )}
      <div className="min-w-0">
        <p className="text-base font-extrabold">{deck.name}</p>
        {deck.description && <p className="text-muted">{deck.description}</p>}
        {deck.has_unlearned_card ? (
          <span className={`${chip} bg-tint-orange text-action-dark`}>
            Có từ mới
          </span>
        ) : (
          <span className={`${chip} bg-tint-green text-correct`}>
            Đã học hết ✓
          </span>
        )}
      </div>
    </div>
  );
};

export default DeckItem;
