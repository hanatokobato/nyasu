import { ReactNode } from 'react';
import NyasuImage from './NyasuImage';
import { ResultText } from '@/lib/resultText';

interface IProps extends ResultText {
  extra?: ReactNode;
}

const ResultBanner = ({ result, title, note, extra }: IProps) => {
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
        {extra && <p className="text-sm font-semibold">{extra}</p>}
      </div>
      {result === 'right' && <NyasuImage size={56} alt="" />}
    </div>
  );
};

export default ResultBanner;
