import Image from 'next/image';

interface IProps {
  id: number;
  size: number;
  alt?: string;
  className?: string;
  priority?: boolean;
}

const PokemonImage = ({ id, size, alt = '', className, priority }: IProps) => (
  <Image
    src={`/pokemon/${id}.webp`}
    width={size}
    height={size}
    alt={alt}
    className={className}
    priority={priority}
  />
);

export default PokemonImage;
