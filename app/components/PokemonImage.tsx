import Image from 'next/image';

interface IProps {
  id: number;
  size: number;
  alt?: string;
  className?: string;
  priority?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

const PokemonImage = ({
  id,
  size,
  alt = '',
  className,
  priority,
  onLoad,
  onError,
}: IProps) => (
  <Image
    src={`/pokemon/${id}.webp`}
    width={size}
    height={size}
    alt={alt}
    className={className}
    priority={priority}
    onLoad={onLoad}
    onError={onError}
  />
);

export default PokemonImage;
