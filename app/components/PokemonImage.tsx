import Image from 'next/image';

interface IProps {
  id: number;
  size: number;
  shiny?: boolean;
  alt?: string;
  className?: string;
  priority?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

const PokemonImage = ({
  id,
  size,
  shiny,
  alt = '',
  className,
  priority,
  onLoad,
  onError,
}: IProps) => {
  const image = (
    <Image
      src={`/pokemon/${shiny ? 'shiny/' : ''}${id}.webp`}
      width={size}
      height={size}
      alt={alt}
      className={shiny ? undefined : className}
      priority={priority}
      onLoad={onLoad}
      onError={onError}
    />
  );
  if (!shiny) return image;

  // Some shiny colours are hard to tell from the usual ones, hence the mark.
  return (
    <span
      className={`relative block shrink-0 ${className ?? ''}`}
      style={{ width: size, height: size }}
    >
      {image}
      <span
        aria-hidden="true"
        data-shiny-mark
        className="absolute right-0 top-0 leading-none"
        style={{ fontSize: Math.round(size * 0.28) }}
      >
        ✨
      </span>
    </span>
  );
};

export default PokemonImage;
