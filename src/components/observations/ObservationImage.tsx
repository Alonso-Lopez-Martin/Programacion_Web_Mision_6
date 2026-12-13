import Image from 'next/image';
import { cn } from '@/lib/cn';

interface ObservationImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

// Envoltorio sobre next/image con `fill` responsive y carga diferida. Las fotos de las
// observaciones se sirven como binario desde /api/observations/[id]/image, no como data URL.
export function ObservationImage({ src, alt, sizes, priority, className }: ObservationImageProps) {
  return (
    <div className={cn('relative overflow-hidden bg-space', className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
