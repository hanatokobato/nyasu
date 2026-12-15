import { AudioSource } from '@/types/api';
import Image from 'next/image';

interface IProps {
  audioSource?: AudioSource | null;
}

// Merriam-Webster's logo sits beside every sound button that plays one of its
// recordings, and nowhere else. It's their file, unmodified, drawn at 50 × 50,
// one of the sizes their branding page approves, and it isn't a link.
// unoptimized sends the file itself, not a re-encoded copy. max-w-none and
// shrink-0 keep it at 50 × 50 where space is tight: Tailwind's base style caps
// images at their container's width.
const MerriamWebsterLogo = ({ audioSource }: IProps) =>
  audioSource === AudioSource.MerriamWebster ? (
    <Image
      src="/merriam-webster-logo.png"
      alt="Merriam-Webster"
      width={50}
      height={50}
      className="inline-block align-middle max-w-none shrink-0"
      unoptimized
    />
  ) : null;

export default MerriamWebsterLogo;
