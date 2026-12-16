import NyasuImage from './NyasuImage';
import { ResultText } from '@/lib/resultText';

const ResultBanner = ({ result, title, note }: ResultText) => {
  return (
    <div
      role="status"
      className={`flex items-center gap-3 rounded-card px-4 py-3 text-white ${
        result === 'right' ? 'bg-correct' : 'bg-incorrect'
      }`}
    >
      <div className="flex-1">
        <p className="text-[19px] font-extrabold">{title}</p>
        {note && <p className="text-sm font-semibold">{note}</p>}
      </div>
      {result === 'right' && <NyasuImage size={56} alt="" />}
    </div>
  );
};

export default ResultBanner;
