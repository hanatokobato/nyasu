import { beVietnamProItalic } from '@/app/fonts';

interface IProps {
  className?: string;
}

const Wordmark = ({ className }: IProps) => (
  <span
    className={`${beVietnamProItalic.className} italic font-extrabold ${
      className ?? ''
    }`}
  >
    Nyasu
  </span>
);

export default Wordmark;
