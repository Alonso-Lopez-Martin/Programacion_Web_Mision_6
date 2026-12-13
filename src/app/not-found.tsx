import Link from 'next/link';
import { buttonClasses } from '@/components/ui/buttonClasses';

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-section text-center">
      <p className="font-display text-7xl font-bold text-brand">404</p>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Coordenadas fuera del mapa estelar</h1>
      <p className="text-ink-muted">La página que buscas no existe en este archivo.</p>
      <Link href="/" className={buttonClasses('primary')}>
        Volver al inicio
      </Link>
    </div>
  );
}
