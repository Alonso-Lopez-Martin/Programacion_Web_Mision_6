import Image from 'next/image';
import { cn } from '@/lib/cn';

interface ObservationImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

// Las fotos se guardan como data URL (ya comprimidas): next/image las sirve sin optimizar,
// pero conserva el `fill` responsive y la carga diferida.
export function ObservationImage({ src, alt, sizes, priority, className }: ObservationImageProps) {
  return (
    <div className={cn('relative overflow-hidden bg-space', className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
