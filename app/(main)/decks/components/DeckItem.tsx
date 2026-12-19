import DeckPhoto from '@/app/components/DeckPhoto';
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
      <DeckPhoto
        name={deck.name}
        photoUrl={deck.photo_url}
        size={72}
        className="rounded-field"
      />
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
