import Image from 'next/image';

interface IProps {
  size: number;
  alt?: string;
  className?: string;
  priority?: boolean;
}

const NyasuImage = ({ size, alt = 'Nyasu', className, priority }: IProps) => (
  <Image
    src="/nyasu.png"
    width={size}
    height={size}
    alt={alt}
    className={className}
    priority={priority}
  />
);

export default NyasuImage;
